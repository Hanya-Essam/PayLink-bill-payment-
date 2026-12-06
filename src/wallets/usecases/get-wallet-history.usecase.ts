import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WalletLedgerEntryResponseDto } from '../dtos/wallet-ledger-entry-response.dto';
import { WalletLedgerEntry } from '../entities/wallet-ledger-entry.entity';
import { Wallet } from '../entities/wallet.entity';

@Injectable()
export class GetWalletHistoryUsecase {
  constructor(
    @InjectRepository(Wallet)
    private readonly wallets: Repository<Wallet>,
    @InjectRepository(WalletLedgerEntry)
    private readonly entries: Repository<WalletLedgerEntry>,
  ) {}

  async execute(
    customerId: number,
    limit: number,
    offset: number,
  ): Promise<WalletLedgerEntryResponseDto[]> {
    if (limit < 1 || limit > 100 || offset < 0) {
      throw new BadRequestException('Limit must be 1-100 and offset cannot be negative');
    }

    const wallet = await this.wallets.findOne({
      where: { customer: { id: customerId } },
    });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const entries = await this.entries.find({
      where: { wallet: { id: wallet.id } },
      relations: { performedByCustomer: true },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: limit,
      skip: offset,
    });

    return entries.map((entry) => ({
      id: entry.id,
      performedByCustomerId: entry.performedByCustomer.id,
      type: entry.type,
      amount: entry.amount,
      availableDelta: entry.availableDelta,
      heldDelta: entry.heldDelta,
      source: entry.source,
      reference: entry.reference,
      createdAt: entry.createdAt,
    }));
  }
}
