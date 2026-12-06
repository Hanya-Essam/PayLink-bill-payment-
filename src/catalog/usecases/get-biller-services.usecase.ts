import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Biller } from '../entities/biller.entity.js';
import { Service } from '../entities/service.entity.js';

@Injectable()
export class GetBillerServicesUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
  ) {}

  async execute(
    billerId: number,
    includeInactive: boolean,
  ): Promise<Service[]> {
    const biller = await this.billers.findOne({
      where: { id: billerId },
      relations: { services: true },
    });
    if (!biller || (!includeInactive && !biller.isActive)) {
      throw new NotFoundException('Biller not found');
    }

    return biller.services
      .filter((service) => includeInactive || service.isActive)
      .sort((left, right) => left.name.localeCompare(right.name));
  }
}
