export class FeeQuoteResponseDto {
  serviceId: number;
  billerId: number;
  billerName: string;
  serviceName: string;
  amount: string;
  serviceFee: string;
  totalAmount: string;
  currency: 'EGP';
  promotionApplied: boolean;
}
