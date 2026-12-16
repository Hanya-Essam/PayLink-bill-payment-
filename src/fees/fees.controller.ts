import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Authorize } from '../auth/decorators/authorize.decorator.js';
import { ROLES } from '../common/constants/roles.constant.js';
import { ConfigureServiceFeeDto } from './dtos/configure-service-fee.dto.js';
import { CreateBillerFeePromotionDto } from './dtos/create-biller-fee-promotion.dto.js';
import { FeeQuoteQueryDto } from './dtos/fee-quote-query.dto.js';
import { UpdateBillerFeePromotionDto } from './dtos/update-biller-fee-promotion.dto.js';
import { FeesService } from './fees.service.js';

@Controller('fees')
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Get('quote')
  @Authorize(ROLES.USER, ROLES.ADMIN)
  quote(@Query() query: FeeQuoteQueryDto) {
    return this.feesService.calculateQuote(query.serviceId, query.amount);
  }

  @Put('services/:serviceId/configuration')
  @Authorize(ROLES.ADMIN)
  configureServiceFee(
    @Param('serviceId', ParseIntPipe) serviceId: number,
    @Body() body: ConfigureServiceFeeDto,
  ) {
    return this.feesService.configureServiceFee(serviceId, body);
  }

  @Get('promotions')
  @Authorize(ROLES.ADMIN)
  listPromotions() {
    return this.feesService.listPromotions();
  }

  @Post('promotions')
  @Authorize(ROLES.ADMIN)
  createPromotion(@Body() body: CreateBillerFeePromotionDto) {
    return this.feesService.createPromotion(body);
  }

  @Patch('promotions/:id')
  @Authorize(ROLES.ADMIN)
  updatePromotion(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateBillerFeePromotionDto,
  ) {
    return this.feesService.updatePromotion(id, body);
  }
}
