import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../common/constants/roles.constant.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { normalizeAmountRange, saveOrThrowConflict } from './catalog.utils.js';
import { BillerProtocol } from './entities/biller.entity.js';
import { BillerCatalogSeed } from './seed/biller-catalog.seed.js';
import { CreateBillerUsecase } from './usecases/create-biller.usecase.js';
import { CreateServiceUsecase } from './usecases/create-service.usecase.js';
import { GetBillerServicesUsecase } from './usecases/get-biller-services.usecase.js';
import { GetBillersUsecase } from './usecases/get-billers.usecase.js';
import { UpdateBillerUsecase } from './usecases/update-biller.usecase.js';
import { UpdateServiceUsecase } from './usecases/update-service.usecase.js';

const duplicateName = () => new QueryFailedError('INSERT', [], Object.assign(new Error('dup'), { code: '23505' }));
const field = [{ name: 'meterNumber', label: 'Meter number', type: 'string' as const, required: true }];

describe('catalog.utils', () => {
  it('writes amounts with 2 decimals', () => {
    expect(normalizeAmountRange('5', '10000.5')).toEqual(['5.00', '10000.50']);
  });

  it('min cannot be bigger than max', () => {
    expect(() => normalizeAmountRange('100', '5')).toThrow('minAmount cannot be greater than maxAmount');
  });

  it('refuses a negative or badly written amount', () => {
    expect(() => normalizeAmountRange('-1', '5')).toThrow(BadRequestException);
  });

  it('a duplicate name in the database becomes a clear 409 Conflict', async () => {
    await expect(saveOrThrowConflict(() => Promise.reject(duplicateName()), 'Name taken')).rejects.toThrow(
      new ConflictException('Name taken'),
    );
  });

  it('other database errors are not hidden', async () => {
    const other = new Error('connection lost');

    await expect(saveOrThrowConflict(() => Promise.reject(other), 'x')).rejects.toBe(other);
  });
});

describe('GetBillersUsecase', () => {
  const billers = [
    { name: 'TopUpNet', isActive: true, services: [{ name: 'Mobile Top-Up', isActive: true }] },
    { name: 'AquaCo', isActive: true, services: [{ name: 'Water', isActive: false }] },
    { name: 'OldCo', isActive: false, services: [{ name: 'Old', isActive: true }] },
    { name: 'ElectroCo', isActive: true, services: [{ name: 'Zeta', isActive: true }, { name: 'Alpha', isActive: true }] },
  ];
  const usecase = new GetBillersUsecase({ find: vi.fn().mockResolvedValue(billers) } as never);

  it('customers only see active billers that have active services, sorted by name', async () => {
    const result = await usecase.execute(false);

    expect(result.map((biller) => biller.name)).toEqual(['ElectroCo', 'TopUpNet']);
    expect(result[0].services.map((service) => service.name)).toEqual(['Alpha', 'Zeta']);
  });

  it('an admin sees everything', async () => {
    expect((await usecase.execute(true)).map((biller) => biller.name)).toEqual([
      'AquaCo',
      'ElectroCo',
      'OldCo',
      'TopUpNet',
    ]);
  });
});

describe('GetBillerServicesUsecase', () => {
  const biller = {
    id: 1,
    isActive: true,
    services: [
      { name: 'Water', isActive: false },
      { name: 'Electricity', isActive: true },
    ],
  };

  it('a customer sees only active services', async () => {
    const usecase = new GetBillerServicesUsecase({ findOne: vi.fn().mockResolvedValue(biller) } as never);

    expect((await usecase.execute(1, false)).map((service) => service.name)).toEqual(['Electricity']);
    expect((await usecase.execute(1, true)).map((service) => service.name)).toEqual(['Electricity', 'Water']);
  });

  it('an inactive or missing biller is not found for customers', async () => {
    const inactive = new GetBillerServicesUsecase({ findOne: vi.fn().mockResolvedValue({ ...biller, isActive: false }) } as never);
    const missing = new GetBillerServicesUsecase({ findOne: vi.fn().mockResolvedValue(null) } as never);

    await expect(inactive.execute(1, false)).rejects.toThrow(NotFoundException);
    await expect(missing.execute(1, true)).rejects.toThrow(NotFoundException);
  });
});

describe('Creating and updating billers', () => {
  it('hard case 8: a new biller is only new data, it starts active', async () => {
    const billers = { create: vi.fn((data) => data), save: vi.fn(async (data) => ({ id: 4, ...data })) };

    const saved = await new CreateBillerUsecase(billers as never).execute({ name: '  GasCo ', protocol: BillerProtocol.REST });

    expect(saved).toEqual({ id: 4, name: 'GasCo', protocol: 'REST', isActive: true });
  });

  it('two billers cannot have the same name', async () => {
    const billers = { create: vi.fn((data) => data), save: vi.fn().mockRejectedValue(duplicateName()) };

    await expect(
      new CreateBillerUsecase(billers as never).execute({ name: 'ElectroCo', protocol: BillerProtocol.REST }),
    ).rejects.toThrow('A biller with this name already exists');
  });

  it('updates only the fields that were sent', async () => {
    const biller = { id: 1, name: 'ElectroCo', protocol: BillerProtocol.REST, isActive: true };
    const billers = { findOneBy: vi.fn().mockResolvedValue(biller), save: vi.fn(async (data) => data) };

    const saved = await new UpdateBillerUsecase(billers as never).execute(1, { isActive: false });

    expect(saved).toEqual({ id: 1, name: 'ElectroCo', protocol: 'REST', isActive: false });
  });

  it('updates the name and protocol', async () => {
    const biller = { id: 1, name: 'Old', protocol: BillerProtocol.REST, isActive: true };
    const billers = { findOneBy: vi.fn().mockResolvedValue(biller), save: vi.fn(async (data) => data) };

    const saved = await new UpdateBillerUsecase(billers as never).execute(1, { name: ' New ', protocol: BillerProtocol.SOAP });

    expect(saved).toMatchObject({ name: 'New', protocol: 'SOAP' });
  });

  it('an empty update or unknown biller is refused', async () => {
    const billers = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(new UpdateBillerUsecase(billers as never).execute(1, {})).rejects.toThrow(BadRequestException);
    await expect(new UpdateBillerUsecase(billers as never).execute(1, { name: 'x' })).rejects.toThrow(NotFoundException);
  });
});

describe('Creating and updating services', () => {
  it('creates a service with its required input fields and amount limits', async () => {
    const billers = { findOneBy: vi.fn().mockResolvedValue({ id: 1 }) };
    const services = { create: vi.fn((data) => data), save: vi.fn(async (data) => data) };

    const saved = await new CreateServiceUsecase(billers as never, services as never).execute(1, {
      name: ' Electricity ',
      requiredFields: field,
      minAmount: '5',
      maxAmount: '10000',
    });

    expect(saved).toEqual({
      biller: { id: 1 },
      name: 'Electricity',
      requiredFields: field,
      minAmount: '5.00',
      maxAmount: '10000.00',
      isActive: true,
    });
  });

  it('a service needs an existing biller', async () => {
    const billers = { findOneBy: vi.fn().mockResolvedValue(null) };

    await expect(
      new CreateServiceUsecase(billers as never, {} as never).execute(9, {
        name: 'x',
        requiredFields: field,
        minAmount: '5',
        maxAmount: '10',
      }),
    ).rejects.toThrow('Biller not found');
  });

  it('updates the limits and keeps the rest', async () => {
    const service = { id: 2, name: 'Water', requiredFields: field, minAmount: '5.00', maxAmount: '10000.00', isActive: true };
    const services = { findOne: vi.fn().mockResolvedValue(service), save: vi.fn(async (data) => data) };

    const saved = await new UpdateServiceUsecase(services as never).execute(2, { maxAmount: '5000', isActive: false });

    expect(saved).toMatchObject({ name: 'Water', minAmount: '5.00', maxAmount: '5000.00', isActive: false });
  });

  it('updates the name and the required fields', async () => {
    const service = { id: 2, name: 'Water', requiredFields: [], minAmount: '5.00', maxAmount: '10.00', isActive: true };
    const services = { findOne: vi.fn().mockResolvedValue(service), save: vi.fn(async (data) => data) };

    const saved = await new UpdateServiceUsecase(services as never).execute(2, { name: ' Water Bill ', requiredFields: field });

    expect(saved).toMatchObject({ name: 'Water Bill', requiredFields: field });
  });

  it('an empty update or unknown service is refused', async () => {
    const services = { findOne: vi.fn().mockResolvedValue(null) };

    await expect(new UpdateServiceUsecase(services as never).execute(1, {})).rejects.toThrow(BadRequestException);
    await expect(new UpdateServiceUsecase(services as never).execute(1, { name: 'x' })).rejects.toThrow(NotFoundException);
  });
});

describe('BillerCatalogSeed', () => {
  it('adds the 3 brief billers on start and skips ones that already exist', async () => {
    const inserted: unknown[] = [];
    const builder = () => {
      const chain = {
        insert: () => chain,
        values: (value: unknown) => {
          inserted.push(value);
          return chain;
        },
        orIgnore: () => chain,
        execute: vi.fn(),
      };
      return chain;
    };
    const billers = { createQueryBuilder: builder, findOneByOrFail: vi.fn(async ({ name }) => ({ id: 1, name })) };
    const services = { createQueryBuilder: builder };

    await new BillerCatalogSeed(billers as never, services as never).onApplicationBootstrap();

    expect(billers.findOneByOrFail.mock.calls.map(([where]) => where.name)).toEqual(['ElectroCo', 'AquaCo', 'TopUpNet']);
    expect(inserted).toHaveLength(6);
  });
});

describe('CatalogService and CatalogController', () => {
  function setup() {
    const usecases = Array.from({ length: 6 }, (_, index) => ({ execute: vi.fn().mockResolvedValue(`result-${index}`) }));
    const service = new CatalogService(...(usecases as [never, never, never, never, never, never]));
    return { controller: new CatalogController(service), usecases };
  }
  const as = (role: ROLES) => ({ currentCustomer: { role } }) as never;

  it('admins see inactive billers, customers do not', async () => {
    const { controller, usecases } = setup();

    await controller.listBillers(as(ROLES.ADMIN));
    await controller.listServices(1, as(ROLES.USER));

    expect(usecases[0].execute).toHaveBeenCalledWith(true);
    expect(usecases[1].execute).toHaveBeenCalledWith(1, false);
  });

  it('admin endpoints go to the right use case', async () => {
    const { controller, usecases } = setup();
    const service = { name: 'x', requiredFields: field, minAmount: '5', maxAmount: '10' };

    expect(await controller.createBiller({ name: 'GasCo', protocol: BillerProtocol.REST })).toBe('result-2');
    expect(await controller.updateBiller(1, { isActive: false })).toBe('result-3');
    expect(await controller.createService(1, service)).toBe('result-4');
    expect(await controller.updateService(2, { isActive: false })).toBe('result-5');
    expect(usecases[5].execute).toHaveBeenCalledWith(2, { isActive: false });
  });
});
