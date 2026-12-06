import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BillerFeePromotion } from '../entities/biller-fee-promotion.entity.js';

@Injectable()
export class ListBillerFeePromotionsUsecase {
  constructor(
    @InjectRepository(BillerFeePromotion)
    private readonly promotions: Repository<BillerFeePromotion>,
  ) {}

  execute(): Promise<BillerFeePromotion[]> {
    return this.promotions.find({
      relations: { biller: true },
      order: { startDate: 'DESC', id: 'DESC' },
    });
  }
}
