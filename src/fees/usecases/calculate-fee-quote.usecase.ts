import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { Service } from '../../catalog/entities/service.entity.js';
import { FeeQuoteResponseDto } from '../dtos/fee-quote-response.dto.js';
import { BillerFeePromotion } from '../entities/biller-fee-promotion.entity.js';
import { FeeConfiguration } from '../entities/fee-configuration.entity.js';
import {
  formatMinorUnits,
  parseAmountToMinorUnits,
} from '../utils/fee-calculation.util.js';
import { FeeCalculationStrategyFactory } from '../strategies/fee-calculation-strategy.factory.js';

@Injectable()
export class CalculateFeeQuoteUsecase {
  constructor(
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
    @InjectRepository(FeeConfiguration)
    private readonly configurations: Repository<FeeConfiguration>,
    @InjectRepository(BillerFeePromotion)
    private readonly promotions: Repository<BillerFeePromotion>,
    private readonly strategyFactory: FeeCalculationStrategyFactory,
  ) {}

  async execute(
    serviceId: number,
    amount: string,
  ): Promise<FeeQuoteResponseDto> {
    const service = await this.services.findOne({
      where: { id: serviceId },
      relations: { biller: true },
    });
    if (!service || !service.isActive || !service.biller.isActive) {
      throw new NotFoundException('Active biller service not found');
    }

    const amountMinor = parseAmountToMinorUnits(amount);
    if (amountMinor <= 0n) {
      throw new BadRequestException('Amount must be greater than zero');
    }
    if (
      amountMinor < parseAmountToMinorUnits(service.minAmount) ||
      amountMinor > parseAmountToMinorUnits(service.maxAmount)
    ) {
      throw new BadRequestException(
        `Amount must be between ${service.minAmount} and ${service.maxAmount}`,
      );
    }

    const configuration = await this.configurations.findOne({
      where: { service: { id: serviceId } },
    });
    const today = new Date().toISOString().slice(0, 10);
    const promotion = await this.promotions.findOne({
      where: {
        biller: { id: service.biller.id },
        isActive: true,
        startDate: LessThanOrEqual(today),
        endDate: MoreThanOrEqual(today),
      },
    });

    const serviceFee = promotion
      ? 0n
      : this.strategyFactory
          .create(service.name, configuration)
          .calculate(amountMinor);

    return {
      serviceId: service.id,
      billerId: service.biller.id,
      billerName: service.biller.name,
      serviceName: service.name,
      amount: formatMinorUnits(amountMinor),
      serviceFee: formatMinorUnits(serviceFee),
      totalAmount: formatMinorUnits(amountMinor + serviceFee),
      currency: 'EGP',
      promotionApplied: Boolean(promotion),
    };
  }
}
