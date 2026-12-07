import { ConflictException, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { describe, expect, it, vi } from 'vitest';
import { Wallet } from '../wallets/entities/wallet.entity.js';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';
import { Customer } from './entities/customer.entity.js';
import { BlockCustomerUsecase } from './usecases/block-customer.usecase.js';
import { UnblockCustomerUsecase } from './usecases/unblock-customer.usecase.js';
import { CreateCustomerUsecase } from './usecases/create-customer.usecase.js';
import { FindCustomerByEmailUsecase } from './usecases/find-customer-by-email.usecase.js';
import { VerifyUsecase } from './usecases/verify.usecase.js';

const body = { name: 'Hanya', email: 'h@paylink.eg', phoneNumber: '+201000000000', password: 'Secret123!' };
const stored = {
  id: 1,
  name: 'Hanya',
  email: 'h@paylink.eg',
  phoneNumber: '+201000000000',
  isVerified: false,
  isBlocked: false,
  password: 'hashed',
  createdAt: new Date('2026-12-01T10:00:00Z'),
};

describe('CreateCustomerUsecase', () => {
  function setup(existing: unknown = null) {
    const savedRows: unknown[] = [];
    const customerRepo = { save: vi.fn(async (row) => ({ id: 1, createdAt: stored.createdAt, ...row })) };
    const walletRepo = { create: vi.fn((row) => row), save: vi.fn(async (row) => savedRows.push(row)) };
    const manager = { getRepository: (entity: unknown) => (entity === Wallet ? walletRepo : customerRepo) };
    const customers = { findOne: vi.fn().mockResolvedValue(existing), create: vi.fn((row) => ({ ...row })) };
    const dataSource = { transaction: vi.fn((work) => work(manager)) };
    return { usecase: new CreateCustomerUsecase(customers as never, dataSource as never), customerRepo, savedRows };
  }

  it('saves a hashed password and opens an EGP wallet in the same transaction', async () => {
    const { usecase, customerRepo, savedRows } = setup();

    const result = await usecase.execute(body);

    const savedCustomer = customerRepo.save.mock.calls[0][0] as Customer;
    expect(savedCustomer.password).not.toBe('Secret123!');
    expect(await bcrypt.compare('Secret123!', savedCustomer.password)).toBe(true);
    expect(savedRows).toEqual([expect.objectContaining({ currency: 'EGP' })]);
    expect((result as { password?: string } | null)?.password).toBeUndefined();
    expect(result).toMatchObject({ id: 1, email: 'h@paylink.eg' });
  });

  it('the same email or phone cannot register twice', async () => {
    await expect(setup(stored).usecase.execute(body)).rejects.toThrow(ConflictException);
  });
});

describe('FindCustomerByEmailUsecase', () => {
  it('finds a customer by email (login needs the password hash)', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue(stored) };

    const found = await new FindCustomerByEmailUsecase(customers as never).execute('h@paylink.eg');

    expect(found).toMatchObject({ id: 1, password: 'hashed' });
  });

  it('returns null when there is no such email', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue(null) };

    expect(await new FindCustomerByEmailUsecase(customers as never).execute('x@paylink.eg')).toBeNull();
  });
});

describe.each([
  ['VerifyUsecase', VerifyUsecase, 'isVerified'],
  ['BlockCustomerUsecase', BlockCustomerUsecase, 'isBlocked'],
] as const)('%s', (_name, Usecase, flag) => {
  it(`sets ${flag} to true and hides the password`, async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue({ ...stored }), save: vi.fn() };

    const result = await new Usecase(customers as never).execute(1);

    expect(result[flag]).toBe(true);
    expect((result as { password?: string } | null)?.password).toBeUndefined();
    expect(customers.save).toHaveBeenCalledOnce();
  });

  it('does not save again when it is already true', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue({ ...stored, [flag]: true }), save: vi.fn() };

    await new Usecase(customers as never).execute(1);

    expect(customers.save).not.toHaveBeenCalled();
  });

  it('an unknown customer gives Customer not found', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(new Usecase(customers as never).execute(1)).rejects.toThrow(NotFoundException);
  });
});

describe('UnblockCustomerUsecase (FR-21)', () => {
  it('support unblocks a blocked customer and clears the block time', async () => {
    const blocked = { ...stored, isBlocked: true, blockedUntil: new Date('2026-12-15T12:10:00Z') };
    const customers = { findOneBy: vi.fn().mockResolvedValue(blocked), save: vi.fn() };

    const result = await new UnblockCustomerUsecase(customers as never).execute(1);

    expect(result.isBlocked).toBe(false);
    expect(blocked.blockedUntil).toBeNull();
    expect(customers.save).toHaveBeenCalledOnce();
    expect((result as { password?: string }).password).toBeUndefined();
  });

  it('does not save again when the customer is not blocked', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue({ ...stored }), save: vi.fn() };

    await new UnblockCustomerUsecase(customers as never).execute(1);

    expect(customers.save).not.toHaveBeenCalled();
  });

  it('an unknown customer gives Customer not found', async () => {
    const customers = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(new UnblockCustomerUsecase(customers as never).execute(1)).rejects.toThrow(NotFoundException);
  });
});

describe('CustomersService and CustomersController', () => {
  function setup(found: unknown = stored) {
    const create = { execute: vi.fn().mockResolvedValue('created') };
    const find = { execute: vi.fn().mockResolvedValue(found) };
    const verify = { execute: vi.fn().mockResolvedValue('verified') };
    const block = { execute: vi.fn().mockResolvedValue('blocked') };
    const unblock = { execute: vi.fn().mockResolvedValue('unblocked') };
    const service = new CustomersService(create as never, find as never, verify as never, block as never, unblock as never);
    return { service, controller: new CustomersController(service) };
  }

  it('each endpoint goes to the right use case', async () => {
    const { service, controller } = setup();

    expect(await service.create(body)).toBe('created');
    expect(await controller.verify(1)).toBe('verified');
    expect(await controller.block(1)).toBe('blocked');
    expect(await controller.unblock(1)).toBe('unblocked');
  });

  it('security: when support searches a customer by email, the password hash is never shown', async () => {
    const { controller } = setup();

    const result = await controller.findByEmail({ email: 'h@paylink.eg' });

    expect(result).toMatchObject({ id: 1, email: 'h@paylink.eg' });
    expect((result as { password?: string } | null)?.password).toBeUndefined();
  });

  it('searching an unknown email returns null', async () => {
    expect(await setup(null).controller.findByEmail({ email: 'x@paylink.eg' })).toBeNull();
  });
});
