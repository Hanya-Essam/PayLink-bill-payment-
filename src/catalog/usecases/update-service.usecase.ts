import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateServiceDto } from '../dtos/update-service.dto.js';
import { Service } from '../entities/service.entity.js';
import { normalizeAmountRange, saveOrThrowConflict } from '../catalog.utils.js';

@Injectable()
export class UpdateServiceUsecase {
  constructor(
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
  ) {}

  async execute(id: number, body: UpdateServiceDto): Promise<Service> {
    if (Object.keys(body).length === 0) {
      throw new BadRequestException('At least one service field must be provided');
    }

    const service = await this.services.findOne({
      where: { id },
      relations: { biller: true },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const minAmount = body.minAmount ?? service.minAmount;
    const maxAmount = body.maxAmount ?? service.maxAmount;
    const normalizedRange = normalizeAmountRange(minAmount, maxAmount);
    if (body.name !== undefined) {
      service.name = body.name.trim();
    }
    if (body.requiredFields !== undefined) {
      service.requiredFields = body.requiredFields;
    }
    service.minAmount = normalizedRange[0];
    service.maxAmount = normalizedRange[1];
    if (body.isActive !== undefined) {
      service.isActive = body.isActive;
    }

    return saveOrThrowConflict(
      () => this.services.save(service),
      'A service with this name already exists for the biller',
    );
  }
}
