import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Wallet } from '../entities/wallet.entity';
import { WalletResponseDto } from '../dtos/wallet-response.dto';
import { sumWalletBalances } from '../utils/money.util';

@Injectable()
export class GetWalletBalanceUsecase {
  constructor(
    @InjectRepository(Wallet)
    private readonly wallets: Repository<Wallet>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(customerId: number): Promise<WalletResponseDto> {
    const wallet = await this.wallets.findOne({
      where: { customer: { id: customerId } },
    });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return {
      id: wallet.id,
      currency: wallet.currency,
      ...(await sumWalletBalances(this.dataSource.manager, wallet.id)),
      createdAt: wallet.createdAt,
    };
  }
}
