import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { Authorize } from '../auth/decorators/authorize.decorator.js';
import { IPrincipal } from '../auth/interfaces/principal.interface.js';
import { ROLES } from '../common/constants/roles.constant.js';
import { CreatePaymentDto } from './dtos/create-payment.dto.js';
import { PaymentCallbackDto } from './dtos/payment-callback.dto.js';
import { PaymentsService } from './payments.service.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';

type AuthenticatedRequest = Request & { currentCustomer?: IPrincipal };

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly payments: PaymentsService,
    private readonly config: ConfigService,
  ) {}

  @Post()
  @Authorize(ROLES.USER, ROLES.AGENT)
  initiate(
    @Req() request: AuthenticatedRequest,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body() body: CreatePaymentDto,
  ) {
    const actorId = this.getCustomerId(request);
    const agentId = request.currentCustomer?.role === ROLES.AGENT ? actorId : undefined;
    const customerId = Number(agentId ? body.customerId : actorId);
    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
      throw new BadRequestException('A valid customerId is required');
    }
    return this.payments.initiate(customerId, body, idempotencyKey, agentId);
  }

  @Get('reference/:reference')
  @Authorize(ROLES.SUPPORT_EMPLOYEE, ROLES.ADMIN)
  findByReference(@Param('reference') reference: string) {
    return this.payments.findByReference(reference);
  }

  @Get(':id')
  @Authorize(ROLES.USER, ROLES.AGENT, ROLES.ADMIN, ROLES.SUPPORT_EMPLOYEE)
  getOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.payments.getById(this.getCustomerId(request), id);
  }

  @Post(':id/complete')
  @Authorize(ROLES.ADMIN)
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.payments.complete(id);
  }

  @Post(':id/fail')
  @Authorize(ROLES.ADMIN)
  fail(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { reason?: string },
  ) {
    return this.payments.fail(id, body.reason);
  }

  @Post(':id/unknown')
  @Authorize(ROLES.ADMIN)
  unknown(@Param('id', ParseIntPipe) id: number) {
    return this.payments.unknown(id);
  }

  @Post('callback')
  @Public()
  callback(
    @Headers('x-biller-secret') secret: string,
    @Body() body: PaymentCallbackDto,
  ) {
    const configuredSecret = this.config.get<string>('billerCallbackSecret');
    if (!configuredSecret) {
      throw new BadRequestException(
        'Biller callback authentication is not configured',
      );
    }
    const supplied = Buffer.from(secret ?? '');
    const expected = Buffer.from(configuredSecret);
    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      throw new UnauthorizedException('Invalid biller callback secret');
    }
    return this.payments.callback(body);
  }

  private getCustomerId(request: AuthenticatedRequest): number {
    const customerId = Number(request.currentCustomer?.user._id);
    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
      throw new UnauthorizedException('Authenticated customer not found');
    }
    return customerId;
  }
}
