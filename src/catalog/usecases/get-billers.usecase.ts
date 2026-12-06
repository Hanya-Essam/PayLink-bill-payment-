import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Biller } from '../entities/biller.entity.js';

@Injectable()
export class GetBillersUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
  ) {}

  async execute(includeInactive: boolean): Promise<Biller[]> {
    const billers = await this.billers.find({ relations: { services: true } });
    return billers
      .filter((biller) => includeInactive || biller.isActive)
      .map((biller) => ({
        ...biller,
        services: biller.services
          .filter((service) => includeInactive || service.isActive)
          .sort((left, right) => left.name.localeCompare(right.name)),
      }))
      .filter((biller) => includeInactive || biller.services.length > 0)
      .sort((left, right) => left.name.localeCompare(right.name));
  }
}
