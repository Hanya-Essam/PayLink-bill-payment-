import { describe, it, expect, vi } from 'vitest';
import { CommandInvoker } from './command-invoker.js';
import { RequeryPaymentCommand } from './requery-payment.command.js';

function setup(answer: string) {
  const payment = { id: 7, reference: 'PAY-7', service: { biller: { name: 'ElectroCo' } } };
  const billers = { queryPayment: vi.fn().mockResolvedValue(answer) };
  const resolve = { complete: vi.fn(), fail: vi.fn() };
  const scheduleNext = vi.fn();
  const command = new RequeryPaymentCommand(payment as never, billers as never, resolve as never, scheduleNext);
  return { command, billers, resolve, scheduleNext };
}

describe('RequeryPaymentCommand (hard case 2, brief 2.6)', () => {
  it('asks the right biller about the payment reference', async () => {
    const { command, billers } = setup('CONFIRMED');

    await command.execute();

    expect(billers.queryPayment).toHaveBeenCalledWith('ElectroCo', 'PAY-7');
  });

  it('the biller has it -> the Unknown payment is completed', async () => {
    const { command, resolve, scheduleNext } = setup('CONFIRMED');

    await command.execute();

    expect(resolve.complete).toHaveBeenCalledWith(7);
    expect(scheduleNext).not.toHaveBeenCalled();
  });

  it('the biller refused it -> failed and refunded', async () => {
    const { command, resolve } = setup('REFUSED');

    await command.execute();

    expect(resolve.fail).toHaveBeenCalledWith(7, 'The biller did not accept the payment');
  });

  it.each(['NOT_FOUND', 'PENDING', 'UNREACHABLE'])(
    '%s -> still Unknown: never refunded here, the next re-query is planned',
    async (answer) => {
      const { command, resolve, scheduleNext } = setup(answer);

      await command.execute();

      expect(resolve.complete).not.toHaveBeenCalled();
      expect(resolve.fail).not.toHaveBeenCalled();
      expect(scheduleNext).toHaveBeenCalledOnce();
    },
  );

  it('has a readable name for the logs', () => {
    expect(setup('CONFIRMED').command.name).toBe('requery:PAY-7');
  });
});

describe('CommandInvoker', () => {
  it('runs every command, even when one fails', async () => {
    const invoker = new CommandInvoker();
    const ran: string[] = [];
    const ok = (name: string) => ({ name, execute: async () => void ran.push(name) });
    const broken = { name: 'broken', execute: async () => { throw new Error('boom'); } };

    const report = await invoker.run([ok('a'), broken, ok('b')]);

    expect(ran).toEqual(['a', 'b']);
    expect(report).toEqual({ succeeded: 2, failed: 1 });
  });
});