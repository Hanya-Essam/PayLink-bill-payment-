import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateBillerFeePromotionDto } from '../dtos/update-biller-fee-promotion.dto.js';
import { BillerFeePromotion } from '../entities/biller-fee-promotion.entity.js';

@Injectable()
export class UpdateBillerFeePromotionUsecase {
  constructor(
    @InjectRepository(BillerFeePromotion)
    private readonly promotions: Repository<BillerFeePromotion>,
  ) {}

  async execute(
    id: number,
    body: UpdateBillerFeePromotionDto,
  ): Promise<BillerFeePromotion> {
    const promotion = await this.promotions.findOneBy({ id });
    if (!promotion) {
      throw new NotFoundException('Promotion not found');
    }

    const startDate = body.startDate ?? promotion.startDate;
    const endDate = body.endDate ?? promotion.endDate;
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      startDate > endDate
    ) {
      throw new BadRequestException(
        'Promotion dates must be valid dates with startDate on or before endDate',
      );
    }

    Object.assign(promotion, body);
    return this.promotions.save(promotion);
  }
}
