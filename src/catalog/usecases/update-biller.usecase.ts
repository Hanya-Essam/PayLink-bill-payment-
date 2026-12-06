import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateBillerDto } from '../dtos/update-biller.dto.js';
import { Biller } from '../entities/biller.entity.js';
import { saveOrThrowConflict } from '../catalog.utils.js';

@Injectable()
export class UpdateBillerUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
  ) {}

  async execute(id: number, body: UpdateBillerDto): Promise<Biller> {
    if (Object.keys(body).length === 0) {
      throw new BadRequestException('At least one biller field must be provided');
    }

    const biller = await this.billers.findOneBy({ id });
    if (!biller) {
      throw new NotFoundException('Biller not found');
    }

    if (body.name !== undefined) {
      biller.name = body.name.trim();
    }
    if (body.protocol !== undefined) {
      biller.protocol = body.protocol;
    }
    if (body.isActive !== undefined) {
      biller.isActive = body.isActive;
    }

    return saveOrThrowConflict(
      () => this.billers.save(biller),
      'A biller with this name already exists',
    );
  }
}
