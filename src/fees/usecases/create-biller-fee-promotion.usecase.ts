import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Biller } from '../../catalog/entities/biller.entity.js';
import { CreateBillerFeePromotionDto } from '../dtos/create-biller-fee-promotion.dto.js';
import { BillerFeePromotion } from '../entities/biller-fee-promotion.entity.js';

@Injectable()
export class CreateBillerFeePromotionUsecase {
  constructor(
    @InjectRepository(Biller)
    private readonly billers: Repository<Biller>,
    @InjectRepository(BillerFeePromotion)
    private readonly promotions: Repository<BillerFeePromotion>,
  ) {}

  async execute(
    body: CreateBillerFeePromotionDto,
  ): Promise<BillerFeePromotion> {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.endDate) ||
      body.startDate > body.endDate
    ) {
      throw new BadRequestException(
        'Promotion dates must be valid dates with startDate on or before endDate',
      );
    }

    const biller = await this.billers.findOneBy({ id: body.billerId });
    if (!biller) {
      throw new NotFoundException('Biller not found');
    }

    return this.promotions.save(
      this.promotions.create({
        biller,
        startDate: body.startDate,
        endDate: body.endDate,
        isActive: true,
      }),
    );
  }
}
