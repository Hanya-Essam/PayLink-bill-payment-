import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { PaymentEvent } from '../events/payment-events.js';
import { ReconciliationController } from './reconciliation.controller.js';
import { ReconciliationService } from './reconciliation.service.js';
import { ReconciliationEventsSubscriber } from './services/reconciliation-events.subscriber.js';
import { RecordPaymentOutcomeUsecase } from './usecases/record-payment-outcome.usecase.js';
import { RunReconciliationUsecase } from './usecases/run-reconciliation.usecase.js';
import { parseSettlementFile } from './utils/settlement-file.js';

const record = (reference: string, status: string, billAmount = '120.50', billerName = 'AquaCo', day = '2026-12-15') => ({
  reference,
  billerName,
  billAmount,
  status,
  lastEventAt: new Date(`${day}T10:00:00Z`),
});

function runSetup(known: unknown[]) {
  const records = { find: vi.fn().mockResolvedValue(known) };
  const reports = { create: vi.fn((row) => row), save: vi.fn(async (row) => ({ id: 1, ...row })) };
  return { usecase: new RunReconciliationUsecase(records as never, reports as never), records, reports };
}

describe('parseSettlementFile', () => {
  it('reads the biller file (reference, amount, status)', () => {
    expect(parseSettlementFile('reference,amount,status\nPAY-1, 120.5 ,paid\n\nPAY-2,350,FAILED\n')).toEqual([
      { reference: 'PAY-1', amount: '120.50', status: 'PAID' },
      { reference: 'PAY-2', amount: '350.00', status: 'FAILED' },
    ]);
  });

  it.each([
    ['PAY-1,120,PAID', 'The settlement file must start with the header'],
    ['reference,amount,status\nPAY-1,120,MAYBE', 'Settlement line 2 is not valid'],
    ['reference,amount,status\nPAY-1,,PAID', 'Settlement line 2 is not valid'],
  ])('refuses a broken file', (csv, message) => {
    expect(() => parseSettlementFile(csv)).toThrow(message);
  });
});

describe('RunReconciliationUsecase', () => {
  it('hard case 7: the biller lists as PAID a payment PayLink has as Failed -> flagged for support', async () => {
    const { usecase } = runSetup([record('PAY-7', 'Failed')]);

    const report = await usecase.execute('AquaCo', '2026-12-15', 'reference,amount,status\nPAY-7,120.50,PAID');

    expect(report.matchedCount).toBe(0);
    expect(report.differences).toEqual([
      {
        reference: 'PAY-7',
        issue: 'STATUS_MISMATCH',
        paylinkStatus: 'Failed',
        billerStatus: 'PAID',
        paylinkAmount: '120.50',
        billerAmount: '120.50',
        note: 'The biller says PAID but PayLink has Failed; support must review',
      },
    ]);
  });

  it('matching payments are counted and not flagged', async () => {
    const { usecase } = runSetup([record('PAY-1', 'Completed'), record('PAY-2', 'Failed')]);

    const report = await usecase.execute(
      'AquaCo',
      '2026-12-15',
      'reference,amount,status\nPAY-1,120.50,PAID\nPAY-2,120.50,FAILED',
    );

    expect(report).toMatchObject({ settlementRows: 2, matchedCount: 2, differences: [] });
  });

  it('flags a payment still Unknown at PayLink that the biller says was paid', async () => {
    const { usecase } = runSetup([record('PAY-3', 'Unknown')]);

    const report = await usecase.execute('AquaCo', '2026-12-15', 'reference,amount,status\nPAY-3,120.50,PAID');

    expect(report.differences[0]).toMatchObject({ issue: 'STATUS_MISMATCH', paylinkStatus: 'Unknown' });
  });

  it('flags a different amount, a payment PayLink never saw, and a completed payment the biller forgot', async () => {
    const { usecase } = runSetup([record('PAY-4', 'Completed', '120.50'), record('PAY-6', 'Completed', '50.00')]);

    const report = await usecase.execute(
      'AquaCo',
      '2026-12-15',
      'reference,amount,status\nPAY-4,99.00,PAID\nPAY-5,10.00,PAID',
    );

    expect(report.differences.map((difference) => [difference.reference, difference.issue])).toEqual([
      ['PAY-4', 'AMOUNT_MISMATCH'],
      ['PAY-5', 'MISSING_IN_PAYLINK'],
      ['PAY-6', 'MISSING_IN_SETTLEMENT'],
    ]);
  });

  it("another biller's completed payments are not counted as missing", async () => {
    const { usecase } = runSetup([record('PAY-8', 'Completed', '350.00', 'ElectroCo')]);

    const report = await usecase.execute('AquaCo', '2026-12-15', 'reference,amount,status\n');

    expect(report.differences).toEqual([]);
  });

  it('refuses a badly written date', async () => {
    await expect(runSetup([]).usecase.execute('AquaCo', '15-12-2026', 'reference,amount,status')).rejects.toThrow(
      BadRequestException,
    );
  });
});

describe('RecordPaymentOutcomeUsecase (Reconciliation keeps its own copy from events)', () => {
  const event: PaymentEvent = {
    topic: 'payment.failed',
    paymentId: 7,
    reference: 'PAY-7',
    customerId: 1,
    billerName: 'AquaCo',
    billAmount: '120.50',
    totalAmount: '123.00',
    status: 'Failed',
    phoneNumber: '+20',
    emailAddress: 'x@paylink.eg',
    message: 'failed',
    occurredAt: '2026-12-15T10:00:00.000Z',
  };

  function setup(existing: unknown) {
    const records = { findOneBy: vi.fn().mockResolvedValue(existing), create: vi.fn((row) => ({ ...row })), save: vi.fn() };
    return { usecase: new RecordPaymentOutcomeUsecase(records as never), records };
  }

  it('a new payment outcome is saved', async () => {
    const { usecase, records } = setup(null);

    await usecase.execute(event);

    expect(records.save).toHaveBeenCalledWith({
      reference: 'PAY-7',
      billerName: 'AquaCo',
      billAmount: '120.50',
      status: 'Failed',
      lastEventAt: new Date('2026-12-15T10:00:00.000Z'),
    });
  });

  it('a later event (Unknown -> Completed) updates the status', async () => {
    const existing = { reference: 'PAY-7', status: 'Unknown', lastEventAt: new Date('2026-12-15T09:00:00Z') };
    const { usecase } = setup(existing);

    await usecase.execute({ ...event, topic: 'payment.completed', status: 'Completed' });

    expect(existing.status).toBe('Completed');
  });

  it('an older event that arrives late does not overwrite a newer one', async () => {
    const existing = { reference: 'PAY-7', status: 'Completed', lastEventAt: new Date('2026-12-15T11:00:00Z') };
    const { usecase, records } = setup(existing);

    await usecase.execute({ ...event, status: 'Unknown' });

    expect(records.save).not.toHaveBeenCalled();
    expect(existing.status).toBe('Completed');
  });
});

describe('ReconciliationEventsSubscriber', () => {
  it('its own "reconciliation" queue receives every payment event', async () => {
    let handler: ((event: unknown) => Promise<void>) | undefined;
    const bus = {
      subscribe: vi.fn(async (_queue: string, _topics: string[], h: (event: unknown) => Promise<void>) => {
        handler = h;
      }),
    };
    const record = { execute: vi.fn() };

    await new ReconciliationEventsSubscriber(bus as never, record as never).onApplicationBootstrap();
    await handler?.({ reference: 'PAY-1' });

    expect(bus.subscribe).toHaveBeenCalledWith(
      'reconciliation',
      ['payment.completed', 'payment.failed', 'payment.unknown'],
      expect.any(Function),
    );
    expect(record.execute).toHaveBeenCalledWith({ reference: 'PAY-1' });
  });
});

describe('ReconciliationService and ReconciliationController', () => {
  function setup(found: unknown = { id: 1 }) {
    const run = { execute: vi.fn().mockResolvedValue('report') };
    const reports = { find: vi.fn().mockResolvedValue(['r1']), findOneBy: vi.fn().mockResolvedValue(found) };
    return { controller: new ReconciliationController(new ReconciliationService(run as never, reports as never)), run, reports };
  }

  it('support or admin runs a report and reads past reports', async () => {
    const { controller, run, reports } = setup();
    const body = { billerName: 'AquaCo', settlementDate: '2026-12-15', csv: 'reference,amount,status' };

    expect(await controller.run(body)).toBe('report');
    expect(await controller.list()).toEqual(['r1']);
    expect(await controller.getOne(1)).toEqual({ id: 1 });
    expect(run.execute).toHaveBeenCalledWith('AquaCo', '2026-12-15', 'reference,amount,status');
    expect(reports.find).toHaveBeenCalledWith({ order: { createdAt: 'DESC', id: 'DESC' }, take: 50 });
  });

  it('an unknown report gives 404', async () => {
    await expect(setup(null).controller.getOne(9)).rejects.toThrow(NotFoundException);
  });
});
