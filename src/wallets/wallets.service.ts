import { Injectable } from '@nestjs/common';
import { WalletLedgerEntryResponseDto } from './dtos/wallet-ledger-entry-response.dto';
import { TopUpDto } from './dtos/top-up.dto';
import { WalletResponseDto } from './dtos/wallet-response.dto';
import { WalletTopUpSource } from './entities/wallet-ledger-entry.entity';
import { GetWalletBalanceUsecase } from './usecases/get-wallet-balance.usecase';
import { GetWalletHistoryUsecase } from './usecases/get-wallet-history.usecase';
import { TopUpWalletUsecase } from './usecases/top-up-wallet.usecase';

@Injectable()
export class WalletsService {
  constructor(
    private readonly getWalletBalanceUsecase: GetWalletBalanceUsecase,
    private readonly getWalletHistoryUsecase: GetWalletHistoryUsecase,
    private readonly topUpWalletUsecase: TopUpWalletUsecase,
  ) {}

  getBalance(customerId: number): Promise<WalletResponseDto> {
    return this.getWalletBalanceUsecase.execute(customerId);
  }

  getHistory(
    customerId: number,
    limit: number,
    offset: number,
  ): Promise<WalletLedgerEntryResponseDto[]> {
    return this.getWalletHistoryUsecase.execute(customerId, limit, offset);
  }

  topUp(
    customerId: number,
    body: TopUpDto,
    source: WalletTopUpSource,
    idempotencyKey: string,
    actorCustomerId: number,
  ): Promise<WalletLedgerEntryResponseDto> {
    return this.topUpWalletUsecase.execute(
      customerId,
      body,
      source,
      idempotencyKey,
      actorCustomerId,
    );
  }
}
