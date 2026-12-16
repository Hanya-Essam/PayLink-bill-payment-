import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBillerDto } from '../dtos/create-biller.dto.js';
import { Biller } from '../entities/biller.entity.js';
import { saveOrThrowConflict } from '../catalog.utils.js';

@Injectable()
export class CreateBillerUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
  ) {}

  execute(body: CreateBillerDto): Promise<Biller> {
    const biller = this.billers.create({
      name: body.name.trim(),
      protocol: body.protocol,
      isActive: true,
    });
    return saveOrThrowConflict(
      () => this.billers.save(biller),
      'A biller with this name already exists',
    );
  }
}
