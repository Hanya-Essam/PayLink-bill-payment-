import type { FraudCheckRequest, FraudDecision } from '../interfaces/fraud-check.interface.js';

export abstract class FraudRule {
  private next: FraudRule | null = null;

  setNext(rule: FraudRule): FraudRule {
    this.next = rule;
    return rule;
  }

  async check(request: FraudCheckRequest): Promise<FraudDecision> {
    const reason = await this.evaluate(request);
    if (reason) {
      return { allowed: false, reason };
    }
    return this.next ? this.next.check(request) : { allowed: true };
  }

  protected abstract evaluate(request: FraudCheckRequest): Promise<string | null>;
}