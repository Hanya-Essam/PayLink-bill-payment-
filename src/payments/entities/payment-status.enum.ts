export enum PaymentStatus {
  INITIATED = 'Initiated',
  FUNDS_HELD = 'FundsHeld',
  SENT_TO_BILLER = 'SentToBiller',
  COMPLETED = 'Completed',
  FAILED = 'Failed',
  UNKNOWN = 'Unknown',
  REJECTED = 'Rejected',
  REFUNDED = 'Refunded',
}