import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '../customers/entities/customer.entity';
import { WalletLedgerEntry } from './entities/wallet-ledger-entry.entity';
import { Wallet } from './entities/wallet.entity';
import { GetWalletBalanceUsecase } from './usecases/get-wallet-balance.usecase';
import { GetWalletHistoryUsecase } from './usecases/get-wallet-history.usecase';
import { TopUpWalletUsecase } from './usecases/top-up-wallet.usecase';
import { WalletLedgerService } from './services/wallet-ledger.service';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Wallet, WalletLedgerEntry])],
  controllers: [WalletsController],
  providers: [
    WalletsService,
    WalletLedgerService,
    GetWalletBalanceUsecase,
    GetWalletHistoryUsecase,
    TopUpWalletUsecase,
  ],
  exports: [WalletLedgerService, WalletsService],
})
export class WalletsModule {}
