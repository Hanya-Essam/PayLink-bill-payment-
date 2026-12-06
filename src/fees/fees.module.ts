import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Biller } from '../catalog/entities/biller.entity.js';
import { Service } from '../catalog/entities/service.entity.js';
import { BillerFeePromotion } from './entities/biller-fee-promotion.entity.js';
import { FeeConfiguration } from './entities/fee-configuration.entity.js';
import { FeesController } from './fees.controller.js';
import { FeesService } from './fees.service.js';
import { FeeCalculationStrategyFactory } from './strategies/fee-calculation-strategy.factory.js';
import { CalculateFeeQuoteUsecase } from './usecases/calculate-fee-quote.usecase.js';
import { ConfigureServiceFeeUsecase } from './usecases/configure-service-fee.usecase.js';
import { CreateBillerFeePromotionUsecase } from './usecases/create-biller-fee-promotion.usecase.js';
import { ListBillerFeePromotionsUsecase } from './usecases/list-biller-fee-promotions.usecase.js';
import { UpdateBillerFeePromotionUsecase } from './usecases/update-biller-fee-promotion.usecase.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Biller,
      Service,
      FeeConfiguration,
      BillerFeePromotion,
    ]),
  ],
  controllers: [FeesController],
  providers: [
    FeesService,
    FeeCalculationStrategyFactory,
    CalculateFeeQuoteUsecase,
    ConfigureServiceFeeUsecase,
    CreateBillerFeePromotionUsecase,
    UpdateBillerFeePromotionUsecase,
    ListBillerFeePromotionsUsecase,
  ],
  exports: [FeesService],
})
export class FeesModule {}
