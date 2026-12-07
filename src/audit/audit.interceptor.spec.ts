import { lastValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../common/constants/roles.constant.js';
import { AuditInterceptor } from './audit.interceptor.js';

function run(method: string, role: ROLES | undefined, handler = of('result')) {
  const auditLogs = { create: vi.fn((row) => row), save: vi.fn() };
  const request = {
    method,
    originalUrl: '/customers/5/block',
    currentCustomer: role ? { role, user: { _id: '3' } } : undefined,
  };
  const context = { switchToHttp: () => ({ getRequest: () => request }) };
  const result = new AuditInterceptor(auditLogs as never).intercept(context as never, { handle: () => handler });
  return { result: lastValueFrom(result), auditLogs };
}

describe('AuditInterceptor (FR-25: every admin action is audited)', () => {
  it('an admin change is written to the audit log, and the answer is unchanged', async () => {
    const { result, auditLogs } = run('PATCH', ROLES.ADMIN);

    expect(await result).toBe('result');
    expect(auditLogs.save).toHaveBeenCalledWith({
      action: 'ADMIN_ACTION',
      details: 'PATCH /customers/5/block',
      paymentId: null,
      actorCustomerId: 3,
    });
  });

  it('a support change is written as SUPPORT_ACTION', async () => {
    const { result, auditLogs } = run('PATCH', ROLES.SUPPORT_EMPLOYEE);

    await result;

    expect(auditLogs.save).toHaveBeenCalledWith(expect.objectContaining({ action: 'SUPPORT_ACTION' }));
  });

  it.each([
    ['GET', ROLES.ADMIN],
    ['POST', ROLES.USER],
    ['POST', ROLES.AGENT],
    ['POST', undefined],
  ])('%s by %s is not an admin action, nothing is written', async (method, role) => {
    const { result, auditLogs } = run(method, role);

    await result;

    expect(auditLogs.save).not.toHaveBeenCalled();
  });

  it('a failed admin action is not written (nothing changed)', async () => {
    const { result, auditLogs } = run('PATCH', ROLES.ADMIN, throwError(() => new Error('Customer not found')));

    await expect(result).rejects.toThrow('Customer not found');
    expect(auditLogs.save).not.toHaveBeenCalled();
  });
});
