import { BadRequestException } from '@nestjs/common';
import { formatMinorUnits, parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';

export interface SettlementRow {
  reference: string;
  amount: string;
  status: 'PAID' | 'FAILED';
}

export function parseSettlementFile(csv: string): SettlementRow[] {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines[0]?.toLowerCase().replace(/\s/g, '') !== 'reference,amount,status') {
    throw new BadRequestException('The settlement file must start with the header: reference,amount,status');
  }

  return lines.slice(1).map((line, index) => {
    const [reference, amount, status] = line.split(',').map((cell) => cell.trim());
    const upperStatus = status?.toUpperCase();
    if (!reference || !amount || (upperStatus !== 'PAID' && upperStatus !== 'FAILED')) {
      throw new BadRequestException(`Settlement line ${index + 2} is not valid: ${line}`);
    }
    return { reference, amount: formatMinorUnits(parseDecimalToMinorUnits(amount)), status: upperStatus };
  });
}
