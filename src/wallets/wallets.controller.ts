import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { Authorize } from '../auth/decorators/authorize.decorator';
import { IPrincipal } from '../auth/interfaces/principal.interface';
import { ROLES } from '../common/constants/roles.constant';
import { TopUpDto } from './dtos/top-up.dto';
import { WalletTopUpSource } from './entities/wallet-ledger-entry.entity';
import { WalletsService } from './wallets.service';

type AuthenticatedRequest = Request & { currentCustomer?: IPrincipal };

@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Get('me')
  @Authorize(ROLES.USER)
  getMyWallet(@Req() request: AuthenticatedRequest) {
    return this.walletsService.getBalance(this.getCustomerId(request));
  }

  @Get('me/ledger')
  @Authorize(ROLES.USER)
  getMyLedger(
    @Req() request: AuthenticatedRequest,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    return this.walletsService.getHistory(
      this.getCustomerId(request),
      limit,
      offset,
    );
  }

  @Post('me/top-ups')
  @Authorize(ROLES.USER)
  topUpByCard(
    @Req() request: AuthenticatedRequest,
    @Body() body: TopUpDto,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    const customerId = this.getCustomerId(request);
    return this.walletsService.topUp(
      customerId,
      body,
      WalletTopUpSource.SIMULATED_CARD,
      idempotencyKey,
      customerId,
    );
  }

  @Post(':customerId/agent-cash-top-ups')
  @Authorize(ROLES.AGENT)
  topUpByAgentCash(
    @Req() request: AuthenticatedRequest,
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() body: TopUpDto,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.walletsService.topUp(
      customerId,
      body,
      WalletTopUpSource.AGENT_CASH,
      idempotencyKey,
      this.getCustomerId(request),
    );
  }

  private getCustomerId(request: AuthenticatedRequest): number {
    const customerId = Number(request.currentCustomer?.user._id);
    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
      throw new UnauthorizedException('Authenticated customer not found');
    }
    return customerId;
  }
}
