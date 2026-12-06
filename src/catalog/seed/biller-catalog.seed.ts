import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Biller, BillerProtocol } from '../entities/biller.entity.js';
import { Service } from '../entities/service.entity.js';
import { RequiredInputField } from '../interfaces/required-input-field.interface.js';

interface SeedService {
  name: string;
  requiredFields: RequiredInputField[];
  minAmount: string;
  maxAmount: string;
}

interface SeedBiller {
  name: string;
  protocol: BillerProtocol;
  services: SeedService[];
}

const BILLER_SEED: SeedBiller[] = [
  {
    name: 'ElectroCo',
    protocol: BillerProtocol.REST,
    services: [
      {
        name: 'Electricity Bill',
        requiredFields: [
          {
            name: 'meterNumber',
            label: 'Meter number',
            type: 'string',
            required: true,
          },
        ],
        minAmount: '0.01',
        maxAmount: '100000.00',
      },
    ],
  },
  {
    name: 'AquaCo',
    protocol: BillerProtocol.SOAP,
    services: [
      {
        name: 'Water Bill',
        requiredFields: [
          {
            name: 'accountNumber',
            label: 'Account number',
            type: 'string',
            required: true,
          },
        ],
        minAmount: '0.01',
        maxAmount: '100000.00',
      },
    ],
  },
  {
    name: 'TopUpNet',
    protocol: BillerProtocol.REST,
    services: [
      {
        name: 'Mobile Top-Up',
        requiredFields: [
          {
            name: 'phoneNumber',
            label: 'Phone number',
            type: 'string',
            required: true,
          },
        ],
        minAmount: '5.00',
        maxAmount: '10000.00',
      },
    ],
  },
];

@Injectable()
export class BillerCatalogSeed implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    for (const seed of BILLER_SEED) {
      await this.billers
        .createQueryBuilder()
        .insert()
        .values({
          name: seed.name,
          protocol: seed.protocol,
          isActive: true,
        })
        .orIgnore()
        .execute();

      const biller = await this.billers.findOneByOrFail({ name: seed.name });
      for (const service of seed.services) {
        await this.services
          .createQueryBuilder()
          .insert()
          .values({ ...service, biller, isActive: true })
          .orIgnore()
          .execute();
      }
    }
  }
}
