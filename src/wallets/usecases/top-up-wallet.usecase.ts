import { Injectable } from '@nestjs/common';
import { WalletLedgerEntryResponseDto } from '../dtos/wallet-ledger-entry-response.dto';
import { TopUpDto } from '../dtos/top-up.dto';
import { WalletLedgerService } from '../services/wallet-ledger.service';
import { WalletTopUpSource } from '../entities/wallet-ledger-entry.entity';

@Injectable()
export class TopUpWalletUsecase {
  constructor(private readonly ledger: WalletLedgerService) {}

  async execute(
    customerId: number,
    body: TopUpDto,
    source: WalletTopUpSource,
    idempotencyKey: string,
    actorCustomerId: number,
  ): Promise<WalletLedgerEntryResponseDto> {
    const entry = await this.ledger.topUp(
      customerId,
      body.amount,
      source,
      idempotencyKey,
      actorCustomerId,
    );

    return {
      id: entry.id,
      performedByCustomerId: entry.performedByCustomer.id,
      type: entry.type,
      amount: entry.amount,
      availableDelta: entry.availableDelta,
      heldDelta: entry.heldDelta,
      source: entry.source,
      reference: entry.reference,
      createdAt: entry.createdAt,
    };
  }
}
