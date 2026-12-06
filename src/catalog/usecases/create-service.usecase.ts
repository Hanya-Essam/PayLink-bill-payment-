import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateServiceDto } from '../dtos/create-service.dto.js';
import { Biller } from '../entities/biller.entity.js';
import { Service } from '../entities/service.entity.js';
import { normalizeAmountRange, saveOrThrowConflict } from '../catalog.utils.js';

@Injectable()
export class CreateServiceUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
  ) {}

  async execute(billerId: number, body: CreateServiceDto): Promise<Service> {
    const biller = await this.billers.findOneBy({ id: billerId });
    if (!biller) {
      throw new NotFoundException('Biller not found');
    }

    const [minAmount, maxAmount] = normalizeAmountRange(
      body.minAmount,
      body.maxAmount,
    );
    const service = this.services.create({
      biller,
      name: body.name.trim(),
      requiredFields: body.requiredFields,
      minAmount,
      maxAmount,
      isActive: body.isActive ?? true,
    });

    return saveOrThrowConflict(
      () => this.services.save(service),
      'A service with this name already exists for the biller',
    );
  }
}
