import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { FeeCalculationType } from './entities/fee-configuration.entity.js';
import { FeesController } from './fees.controller.js';
import { FeesService } from './fees.service.js';
import { FeeCalculationStrategyFactory } from './strategies/fee-calculation-strategy.factory.js';
import { CalculateFeeQuoteUsecase } from './usecases/calculate-fee-quote.usecase.js';
import { ConfigureServiceFeeUsecase } from './usecases/configure-service-fee.usecase.js';
import { CreateBillerFeePromotionUsecase } from './usecases/create-biller-fee-promotion.usecase.js';
import { ListBillerFeePromotionsUsecase } from './usecases/list-biller-fee-promotions.usecase.js';
import { UpdateBillerFeePromotionUsecase } from './usecases/update-biller-fee-promotion.usecase.js';
import { formatMinorUnits, parseAmountToMinorUnits } from './utils/fee-calculation.util.js';

const electricity = {
  id: 1,
  name: 'Electricity bill',
  isActive: true,
  minAmount: '5.00',
  maxAmount: '10000.00',
  biller: { id: 1, name: 'ElectroCo', isActive: true },
};

function quoteSetup(options: { service?: unknown; promotion?: unknown; configuration?: unknown } = {}) {
  const services = { findOne: vi.fn().mockResolvedValue(options.service === undefined ? electricity : options.service) };
  const configurations = { findOne: vi.fn().mockResolvedValue(options.configuration ?? null) };
  const promotions = { findOne: vi.fn().mockResolvedValue(options.promotion ?? null) };
  return new CalculateFeeQuoteUsecase(
    services as never,
    configurations as never,
    promotions as never,
    new FeeCalculationStrategyFactory(),
  );
}

describe('CalculateFeeQuoteUsecase', () => {
  it('brief example: 350 EGP electricity bill -> fee 2.50, total 352.50', async () => {
    const quote = await quoteSetup().execute(1, '350');

    expect(quote).toEqual({
      serviceId: 1,
      billerId: 1,
      billerName: 'ElectroCo',
      serviceName: 'Electricity bill',
      amount: '350.00',
      serviceFee: '2.50',
      totalAmount: '352.50',
      currency: 'EGP',
      promotionApplied: false,
    });
  });

  it('during a biller promotion the fee is 0', async () => {
    const quote = await quoteSetup({ promotion: { id: 4 } }).execute(1, '350');

    expect(quote.serviceFee).toBe('0.00');
    expect(quote.totalAmount).toBe('350.00');
    expect(quote.promotionApplied).toBe(true);
  });

  it('uses the admin configuration when there is one', async () => {
    const configuration = { calculationType: FeeCalculationType.FIXED, fixedAmount: '5.00' };

    expect((await quoteSetup({ configuration }).execute(1, '350')).serviceFee).toBe('5.00');
  });

  it.each([
    ['4.99', 'Amount must be between 5.00 and 10000.00'],
    ['10000.01', 'Amount must be between 5.00 and 10000.00'],
    ['0', 'Amount must be greater than zero'],
  ])('refuses amount %s', async (amount, message) => {
    await expect(quoteSetup().execute(1, amount)).rejects.toThrow(message);
  });

  it.each([null, { ...electricity, isActive: false }, { ...electricity, biller: { ...electricity.biller, isActive: false } }])(
    'a missing or inactive service cannot be quoted',
    async (service) => {
      await expect(quoteSetup({ service }).execute(1, '350')).rejects.toThrow(NotFoundException);
    },
  );
});

describe('ConfigureServiceFeeUsecase', () => {
  function setup(existing: unknown = null) {
    const services = { findOneBy: vi.fn().mockResolvedValue({ id: 1 }) };
    const configurations = {
      findOne: vi.fn().mockResolvedValue(existing),
      create: vi.fn((data) => ({ ...data })),
      save: vi.fn(async (data) => data),
    };
    return { usecase: new ConfigureServiceFeeUsecase(services as never, configurations as never), services, configurations };
  }

  it('saves a new fixed rule and clears the other fields', async () => {
    const { usecase } = setup();

    const saved = await usecase.execute(1, { calculationType: FeeCalculationType.FIXED, fixedAmount: '3.00' });

    expect(saved).toMatchObject({ calculationType: 'fixed', fixedAmount: '3.00', minimumFee: null, thresholdAmount: null });
  });

  it('updates the existing rule instead of making a second one', async () => {
    const existing = { id: 9, calculationType: FeeCalculationType.FIXED, fixedAmount: '2.50' };
    const { usecase, configurations } = setup(existing);

    const saved = await usecase.execute(1, {
      calculationType: FeeCalculationType.THRESHOLD,
      thresholdAmount: '200.00',
      feeAtOrBelowThreshold: '2.00',
      feeAboveThreshold: '4.00',
    });

    expect(configurations.create).not.toHaveBeenCalled();
    expect(saved).toMatchObject({ id: 9, calculationType: 'threshold', fixedAmount: null, feeAboveThreshold: '4.00' });
  });

  it('refuses fields that do not belong to the chosen type', async () => {
    const { usecase } = setup();

    await expect(
      usecase.execute(1, { calculationType: FeeCalculationType.FIXED, fixedAmount: '3.00', minimumFee: '1.00' }),
    ).rejects.toThrow('Fee fields must match the selected calculation type');
  });

  it('refuses a missing required field', async () => {
    const { usecase } = setup();

    await expect(
      usecase.execute(1, { calculationType: FeeCalculationType.PERCENTAGE_MINIMUM, percentageBasisPoints: 150 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('refuses a badly written amount', async () => {
    const { usecase } = setup();

    await expect(usecase.execute(1, { calculationType: FeeCalculationType.FIXED, fixedAmount: '3.555' })).rejects.toThrow(
      'Amount must be a decimal with at most 2 places',
    );
  });

  it('an unknown service gives Service not found', async () => {
    const { usecase, services } = setup();
    services.findOneBy.mockResolvedValue(null);

    await expect(usecase.execute(1, { calculationType: FeeCalculationType.FIXED, fixedAmount: '3.00' })).rejects.toThrow(
      NotFoundException,
    );
  });
});

describe('Biller fee promotions', () => {
  it('creates an active promotion for a biller', async () => {
    const billers = { findOneBy: vi.fn().mockResolvedValue({ id: 2 }) };
    const promotions = { create: vi.fn((data) => data), save: vi.fn(async (data) => ({ id: 1, ...data })) };

    const saved = await new CreateBillerFeePromotionUsecase(billers as never, promotions as never).execute({
      billerId: 2,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(saved).toEqual({ id: 1, biller: { id: 2 }, startDate: '2026-12-01', endDate: '2026-12-31', isActive: true });
  });

  it.each([
    ['2026-12-31', '2026-12-01'],
    ['01-12-2026', '2026-12-31'],
  ])('refuses wrong dates %s -> %s', async (startDate, endDate) => {
    await expect(
      new CreateBillerFeePromotionUsecase({} as never, {} as never).execute({ billerId: 2, startDate, endDate }),
    ).rejects.toThrow(BadRequestException);
  });

  it('refuses an unknown biller', async () => {
    const billers = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(
      new CreateBillerFeePromotionUsecase(billers as never, {} as never).execute({
        billerId: 99,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
    ).rejects.toThrow('Biller not found');
  });

  it('updates the end date and keeps the start date', async () => {
    const promotion = { id: 1, startDate: '2026-12-01', endDate: '2026-12-31', isActive: true };
    const promotions = { findOneBy: vi.fn().mockResolvedValue(promotion), save: vi.fn(async (data) => data) };

    const saved = await new UpdateBillerFeePromotionUsecase(promotions as never).execute(1, { endDate: '2027-01-15' });

    expect(saved).toMatchObject({ startDate: '2026-12-01', endDate: '2027-01-15' });
  });

  it('cannot move the end before the start', async () => {
    const promotion = { id: 1, startDate: '2026-12-10', endDate: '2026-12-31' };
    const promotions = { findOneBy: vi.fn().mockResolvedValue(promotion) };

    await expect(
      new UpdateBillerFeePromotionUsecase(promotions as never).execute(1, { endDate: '2026-12-01' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('an unknown promotion gives Promotion not found', async () => {
    const promotions = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(new UpdateBillerFeePromotionUsecase(promotions as never).execute(1, {})).rejects.toThrow(
      'Promotion not found',
    );
  });

  it('lists promotions, newest first', async () => {
    const promotions = { find: vi.fn().mockResolvedValue([]) };

    await new ListBillerFeePromotionsUsecase(promotions as never).execute();

    expect(promotions.find).toHaveBeenCalledWith({ relations: { biller: true }, order: { startDate: 'DESC', id: 'DESC' } });
  });
});

describe('fee-calculation.util', () => {
  it('reads and writes amounts in piasters', () => {
    expect(parseAmountToMinorUnits('2.5')).toBe(250n);
    expect(formatMinorUnits(35250n)).toBe('352.50');
    expect(() => parseAmountToMinorUnits('-1')).toThrow(BadRequestException);
  });
});

describe('FeesService and FeesController', () => {
  it('each endpoint goes to the right use case', async () => {
    const quote = { execute: vi.fn().mockResolvedValue('quote') };
    const configure = { execute: vi.fn().mockResolvedValue('config') };
    const create = { execute: vi.fn().mockResolvedValue('created') };
    const update = { execute: vi.fn().mockResolvedValue('updated') };
    const list = { execute: vi.fn().mockResolvedValue('list') };
    const controller = new FeesController(
      new FeesService(quote as never, configure as never, create as never, update as never, list as never),
    );
    const rule = { calculationType: FeeCalculationType.FIXED, fixedAmount: '2.50' };
    const promotion = { billerId: 1, startDate: '2026-12-01', endDate: '2026-12-31' };

    expect(await controller.quote({ serviceId: 1, amount: '350' })).toBe('quote');
    expect(await controller.configureServiceFee(1, rule)).toBe('config');
    expect(await controller.listPromotions()).toBe('list');
    expect(await controller.createPromotion(promotion)).toBe('created');
    expect(await controller.updatePromotion(3, { isActive: false })).toBe('updated');
    expect(quote.execute).toHaveBeenCalledWith(1, '350');
    expect(update.execute).toHaveBeenCalledWith(3, { isActive: false });
  });
});
