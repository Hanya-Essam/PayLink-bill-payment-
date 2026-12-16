import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '../../catalog/entities/service.entity.js';
import { ConfigureServiceFeeDto } from '../dtos/configure-service-fee.dto.js';
import {
  FeeCalculationType,
  FeeConfiguration,
} from '../entities/fee-configuration.entity.js';
import { parseAmountToMinorUnits } from '../utils/fee-calculation.util.js';

@Injectable()
export class ConfigureServiceFeeUsecase {
  constructor(
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
    @InjectRepository(FeeConfiguration)
    private readonly configurations: Repository<FeeConfiguration>,
  ) {}

  async execute(
    serviceId: number,
    body: ConfigureServiceFeeDto,
  ): Promise<FeeConfiguration> {
    const service = await this.services.findOneBy({ id: serviceId });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    this.validateConfiguration(body);
    const configuration =
      (await this.configurations.findOne({
        where: { service: { id: serviceId } },
      })) ?? this.configurations.create({ service });

    Object.assign(configuration, {
      calculationType: body.calculationType,
      fixedAmount: body.fixedAmount ?? null,
      percentageBasisPoints: body.percentageBasisPoints ?? null,
      minimumFee: body.minimumFee ?? null,
      thresholdAmount: body.thresholdAmount ?? null,
      feeAtOrBelowThreshold: body.feeAtOrBelowThreshold ?? null,
      feeAboveThreshold: body.feeAboveThreshold ?? null,
    });
    return this.configurations.save(configuration);
  }

  private validateConfiguration(body: ConfigureServiceFeeDto): void {
    const has = (field: keyof ConfigureServiceFeeDto) =>
      body[field] !== undefined && body[field] !== null;
    const expectedFields: Record<
      FeeCalculationType,
      (keyof ConfigureServiceFeeDto)[]
    > = {
      [FeeCalculationType.FIXED]: ['fixedAmount'],
      [FeeCalculationType.PERCENTAGE_MINIMUM]: [
        'percentageBasisPoints',
        'minimumFee',
      ],
      [FeeCalculationType.THRESHOLD]: [
        'thresholdAmount',
        'feeAtOrBelowThreshold',
        'feeAboveThreshold',
      ],
    };
    const allFields: (keyof ConfigureServiceFeeDto)[] = [
      'fixedAmount',
      'percentageBasisPoints',
      'minimumFee',
      'thresholdAmount',
      'feeAtOrBelowThreshold',
      'feeAboveThreshold',
    ] as const;
    const requiredFields = expectedFields[body.calculationType];

    if (
      !requiredFields ||
      requiredFields.some((field) => !has(field)) ||
      allFields.some(
        (field) => has(field) !== requiredFields.includes(field),
      )
    ) {
      throw new BadRequestException(
        'Fee fields must match the selected calculation type',
      );
    }

    for (const field of [
      'fixedAmount',
      'minimumFee',
      'thresholdAmount',
      'feeAtOrBelowThreshold',
      'feeAboveThreshold',
    ] as const) {
      const value = body[field];
      if (value !== undefined && value !== null) {
        parseAmountToMinorUnits(value);
      }
    }
  }
}
