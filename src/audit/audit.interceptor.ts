import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Observable, concatMap } from 'rxjs';
import { Repository } from 'typeorm';
import { IPrincipal } from '../auth/interfaces/principal.interface.js';
import { ROLES } from '../common/constants/roles.constant.js';
import { PaymentAuditLog } from '../payments/entities/audit-log.entity.js';

const CHANGING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];
const AUDITED_ROLES: Partial<Record<ROLES, string>> = {
  [ROLES.ADMIN]: 'ADMIN_ACTION',
  [ROLES.SUPPORT_EMPLOYEE]: 'SUPPORT_ACTION',
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    @InjectRepository(PaymentAuditLog)
    private readonly auditLogs: Repository<PaymentAuditLog>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request & { currentCustomer?: IPrincipal }>();
    const role = request.currentCustomer?.role;
    const action = role ? AUDITED_ROLES[role] : undefined;
    if (!action || !CHANGING_METHODS.includes(request.method)) {
      return next.handle();
    }

    const actorCustomerId = Number(request.currentCustomer?.user._id) || null;
    const details = `${request.method} ${request.originalUrl}`;
    return next.handle().pipe(
      concatMap(async (result: unknown) => {
        await this.auditLogs.save(this.auditLogs.create({ action, details, paymentId: null, actorCustomerId }));
        return result;
      }),
    );
  }
}
