import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { hashToken } from './utils/token-hash.util.js';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../common/constants/roles.constant.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from './guards/authentication.guard.js';
import { AuthorizeGuard } from './guards/authorize.guard.js';
import { GenerateTokenUsecase } from './use-cases/generate-token.usecase.js';
import { LoginUsecase } from './use-cases/login.usecase.js';
import { RefreshTokenUsecase } from './use-cases/refresh-token.usecase.js';
import { RegisterUsecase } from './use-cases/register.usecase.js';

const jwt = new JwtService({ secret: 'test-secret', signOptions: { expiresIn: '1h' } });
const config = { getOrThrow: vi.fn().mockReturnValue('7d') };

function tokenSetup() {
  const saved: { userId?: string; refreshToken?: string } = {};
  const refreshTokens = {
    upsert: vi.fn(async (row) => Object.assign(saved, row)),
    findOneBy: vi.fn(async () => (saved.userId ? saved : null)),
  };
  const generate = new GenerateTokenUsecase(jwt, refreshTokens as never, config as never);
  return { generate, refreshTokens, saved };
}

describe('GenerateTokenUsecase', () => {
  it('gives an access token and a refresh token, and stores only the hash of the refresh token', async () => {
    const { generate, saved } = tokenSetup();

    const tokens = await generate.execute('1');

    expect(jwt.verify(tokens.accessToken)).toMatchObject({ userId: '1' });
    expect(jwt.verify(tokens.refreshToken)).toMatchObject({ userId: '1', type: 'refreshToken' });
    expect(saved.refreshToken).not.toBe(tokens.refreshToken);
    expect(saved.refreshToken).toBe(hashToken(tokens.refreshToken));
  });
});

describe('LoginUsecase', () => {
  const customer = { id: 1, password: bcrypt.hashSync('Secret123!', 4) };

  function setup(found: unknown) {
    const customers = { findByEmail: vi.fn().mockResolvedValue(found) };
    const generate = { execute: vi.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r' }) };
    return { login: new LoginUsecase(customers as never, generate as never), generate };
  }

  it('the right password gives tokens', async () => {
    const { login, generate } = setup(customer);

    expect(await login.execute({ email: 'h@paylink.eg', password: 'Secret123!' })).toEqual({
      accessToken: 'a',
      refreshToken: 'r',
    });
    expect(generate.execute).toHaveBeenCalledWith('1');
  });

  it('a wrong password and an unknown email give the same message (no hint for attackers)', async () => {
    await expect(setup(customer).login.execute({ email: 'h@paylink.eg', password: 'wrong' })).rejects.toThrow(
      new BadRequestException('Invalid credentials'),
    );
    await expect(setup(null).login.execute({ email: 'x@paylink.eg', password: 'x' })).rejects.toThrow(
      new BadRequestException('Invalid credentials'),
    );
  });
});

describe('RegisterUsecase', () => {
  it('creates the customer and logs them in', async () => {
    const created = new Date('2026-12-01T10:00:00Z');
    const customers = { create: vi.fn().mockResolvedValue({ id: 5, createdAt: created }) };
    const generate = { execute: vi.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r' }) };
    const body = { name: 'Hanya', email: 'h@paylink.eg', phoneNumber: '+201000000000', password: 'Secret123!' };

    const result = await new RegisterUsecase(customers as never, generate as never).execute(body as never);

    expect(result).toEqual({ accessToken: 'a', refreshToken: 'r', createdAt: created });
    expect(generate.execute).toHaveBeenCalledWith('5');
  });
});

describe('RefreshTokenUsecase', () => {
  it('a valid refresh token gives new tokens', async () => {
    const { generate, refreshTokens } = tokenSetup();
    const first = await generate.execute('1');
    const refresh = new RefreshTokenUsecase(jwt, refreshTokens as never, generate);

    const second = await refresh.execute({ refreshToken: first.refreshToken });

    expect(jwt.verify(second.accessToken)).toMatchObject({ userId: '1' });
  });

  it('an access token cannot be used as a refresh token', async () => {
    const { generate, refreshTokens } = tokenSetup();
    const { accessToken } = await generate.execute('1');

    await expect(
      new RefreshTokenUsecase(jwt, refreshTokens as never, generate).execute({ refreshToken: accessToken }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('a fake token is refused', async () => {
    const { generate, refreshTokens } = tokenSetup();

    await expect(
      new RefreshTokenUsecase(jwt, refreshTokens as never, generate).execute({ refreshToken: 'not-a-token' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('security: an old refresh token stops working once a newer one is issued', async () => {
    const { generate, refreshTokens } = tokenSetup();
    const old = await jwt.signAsync({ userId: '1', type: 'refreshToken', n: 1 });
    await generate.execute('1');

    await expect(
      new RefreshTokenUsecase(jwt, refreshTokens as never, generate).execute({ refreshToken: old }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('a user who never logged in has no stored token', async () => {
    const { generate, refreshTokens } = tokenSetup();
    const token = await jwt.signAsync({ userId: '9', type: 'refreshToken' });

    await expect(
      new RefreshTokenUsecase(jwt, refreshTokens as never, generate).execute({ refreshToken: token }),
    ).rejects.toThrow(ForbiddenException);
  });
});

function httpContext(request: object) {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as never;
}
const reflectorWith = (values: Record<string, unknown>) =>
  ({ getAllAndOverride: (key: string) => values[key] }) as unknown as Reflector;

describe('AuthGuard (who are you?)', () => {
  const hanya = { id: 1, name: 'Hanya', email: 'h@paylink.eg', role: ROLES.USER };
  const guard = (found: unknown = hanya, isPublic = false) =>
    new AuthGuard(jwt, { findOneBy: vi.fn().mockResolvedValue(found) } as never, reflectorWith({ isPublic }));

  it('a valid token puts the customer on the request', async () => {
    const request: Record<string, unknown> = { headers: { authorization: `Bearer ${jwt.sign({ userId: '1' })}` } };

    expect(await guard().canActivate(httpContext(request))).toBe(true);
    expect(request.currentCustomer).toEqual({
      user: { _id: '1', name: 'Hanya', email: 'h@paylink.eg' },
      role: ROLES.USER,
    });
  });

  it('public endpoints (login, register) need no token', async () => {
    expect(await guard(hanya, true).canActivate(httpContext({ headers: {} }))).toBe(true);
  });

  it('no token -> 401', async () => {
    await expect(guard().canActivate(httpContext({ headers: {} }))).rejects.toThrow('No token provided');
  });

  it.each([
    ['a fake token', 'Bearer abc', hanya],
    ['a token for a deleted customer', `Bearer ${jwt.sign({ userId: '1' })}`, null],
    ['a token with a bad user id', `Bearer ${jwt.sign({ userId: 'x' })}`, hanya],
  ])('%s -> 401', async (_name, authorization, found) => {
    await expect(guard(found).canActivate(httpContext({ headers: { authorization } }))).rejects.toThrow(
      UnauthorizedException,
    );
  });
});

describe('AuthorizeGuard (are you allowed?)', () => {
  const asRole = (role?: ROLES) => httpContext({ currentCustomer: role ? { role } : undefined });

  it('lets in a role that is on the list', () => {
    expect(new AuthorizeGuard(reflectorWith({ roles: [ROLES.ADMIN] })).canActivate(asRole(ROLES.ADMIN))).toBe(true);
  });

  it('blocks a role that is not on the list', () => {
    expect(() => new AuthorizeGuard(reflectorWith({ roles: [ROLES.ADMIN] })).canActivate(asRole(ROLES.USER))).toThrow(
      ForbiddenException,
    );
    expect(() => new AuthorizeGuard(reflectorWith({ roles: [ROLES.ADMIN] })).canActivate(asRole())).toThrow(
      ForbiddenException,
    );
  });

  it('public endpoints and endpoints without roles are open', () => {
    expect(new AuthorizeGuard(reflectorWith({ isPublic: true })).canActivate(asRole())).toBe(true);
    expect(new AuthorizeGuard(reflectorWith({})).canActivate(asRole(ROLES.USER))).toBe(true);
  });
});

describe('AuthService and AuthController', () => {
  it('each endpoint goes to the right use case', async () => {
    const register = { execute: vi.fn().mockResolvedValue('registered') };
    const login = { execute: vi.fn().mockResolvedValue('logged-in') };
    const generate = { execute: vi.fn().mockResolvedValue('tokens') };
    const refresh = { execute: vi.fn().mockResolvedValue('refreshed') };
    const service = new AuthService(register as never, login as never, generate as never, refresh as never);
    const controller = new AuthController(service);

    expect(await controller.register({} as never)).toBe('registered');
    expect(await controller.login({} as never)).toBe('logged-in');
    expect(await controller.refreshToken({ refreshToken: 'r' })).toBe('refreshed');
    expect(await service.generateTokens('1')).toBe('tokens');
  });
});
