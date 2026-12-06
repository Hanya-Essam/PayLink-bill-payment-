import { Injectable } from '@nestjs/common';
import { ConfigureServiceFeeDto } from './dtos/configure-service-fee.dto.js';
import { CreateBillerFeePromotionDto } from './dtos/create-biller-fee-promotion.dto.js';
import { FeeQuoteResponseDto } from './dtos/fee-quote-response.dto.js';
import { UpdateBillerFeePromotionDto } from './dtos/update-biller-fee-promotion.dto.js';
import { BillerFeePromotion } from './entities/biller-fee-promotion.entity.js';
import { FeeConfiguration } from './entities/fee-configuration.entity.js';
import { CalculateFeeQuoteUsecase } from './usecases/calculate-fee-quote.usecase.js';
import { ConfigureServiceFeeUsecase } from './usecases/configure-service-fee.usecase.js';
import { CreateBillerFeePromotionUsecase } from './usecases/create-biller-fee-promotion.usecase.js';
import { ListBillerFeePromotionsUsecase } from './usecases/list-biller-fee-promotions.usecase.js';
import { UpdateBillerFeePromotionUsecase } from './usecases/update-biller-fee-promotion.usecase.js';

@Injectable()
export class FeesService {
  constructor(
    private readonly calculateFeeQuoteUsecase: CalculateFeeQuoteUsecase,
    private readonly configureServiceFeeUsecase: ConfigureServiceFeeUsecase,
    private readonly createBillerFeePromotionUsecase: CreateBillerFeePromotionUsecase,
    private readonly updateBillerFeePromotionUsecase: UpdateBillerFeePromotionUsecase,
    private readonly listBillerFeePromotionsUsecase: ListBillerFeePromotionsUsecase,
  ) {}

  calculateQuote(
    serviceId: number,
    amount: string,
  ): Promise<FeeQuoteResponseDto> {
    return this.calculateFeeQuoteUsecase.execute(serviceId, amount);
  }

  configureServiceFee(
    serviceId: number,
    body: ConfigureServiceFeeDto,
  ): Promise<FeeConfiguration> {
    return this.configureServiceFeeUsecase.execute(serviceId, body);
  }

  createPromotion(
    body: CreateBillerFeePromotionDto,
  ): Promise<BillerFeePromotion> {
    return this.createBillerFeePromotionUsecase.execute(body);
  }

  updatePromotion(
    id: number,
    body: UpdateBillerFeePromotionDto,
  ): Promise<BillerFeePromotion> {
    return this.updateBillerFeePromotionUsecase.execute(id, body);
  }

  listPromotions(): Promise<BillerFeePromotion[]> {
    return this.listBillerFeePromotionsUsecase.execute();
  }
}
