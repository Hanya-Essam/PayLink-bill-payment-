import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';

// Integration tests: the whole app, a real PostgreSQL database and the mock billers.
// Nothing is mocked. Each test signs up its own customer, so the tests do not
// share balances and do not trip the velocity rule.

let app: INestApplication<App>;
let db: DataSource;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = moduleRef.createNestApplication();
  // The same validation as main.ts
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.init();
  db = app.get(DataSource);
});

afterAll(async () => {
  await app?.close();
});

const api = () => request(app.getHttpServer());

let phoneCounter = 0;
async function newCustomer(): Promise<{ token: string; id: number }> {
  const email = `e2e-${randomUUID()}@paylink.test`;
  phoneCounter += 1;
  const phoneNumber = `0100${Date.now().toString().slice(-5)}${String(phoneCounter).padStart(2, '0')}`;
  await api()
    .post('/auth/register')
    .send({ name: 'E2E Customer', email, password: 'Secret123!', phoneNumber })
    .expect(201);
  const login = await api()
    .post('/auth/login')
    .send({ email, password: 'Secret123!' })
    .expect(201);
  const token = login.body.accessToken as string;
  const rows: { id: number }[] = await db.query(
    'SELECT id FROM customers WHERE email = $1',
    [email],
  );
  return { token, id: rows[0].id };
}

async function topUp(token: string, amount: string) {
  await api()
    .post('/wallets/me/top-ups')
    .set('Authorization', `Bearer ${token}`)
    .set('idempotency-key', randomUUID())
    .send({ amount })
    .expect(201);
}

async function wallet(
  token: string,
): Promise<{ available: number; held: number }> {
  const response = await api()
    .get('/wallets/me')
    .set('Authorization', `Bearer ${token}`)
    .expect(200);
  return {
    available: Number(response.body.availableBalance),
    held: Number(response.body.heldBalance),
  };
}

async function serviceIdOf(billerName: string): Promise<number> {
  const rows: { id: number }[] = await db.query(
    `SELECT s.id FROM services s JOIN billers b ON b.id = s."billerId" WHERE b.name = $1`,
    [billerName],
  );
  return rows[0].id;
}
const electricityServiceId = () => serviceIdOf('ElectroCo');

// Notifications are sent through the event bus, a moment after the payment answer.
async function waitForSms(
  paymentId: number,
): Promise<{ message: string } | undefined> {
  for (let attempt = 0; attempt < 30; attempt++) {
    const rows: { message: string }[] = await db.query(
      `SELECT message FROM notifications WHERE "paymentId" = $1 AND channel = 'SMS'`,
      [paymentId],
    );
    if (rows.length > 0) return rows[0];
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return undefined;
}

function pay(
  token: string,
  serviceId: number,
  meter: string,
  amount: string,
  key = randomUUID(),
) {
  return api()
    .post('/payments')
    .set('Authorization', `Bearer ${token}`)
    .set('idempotency-key', key)
    .send({ serviceId, accountNumber: meter, amount });
}

describe('PayLink API with a real database', () => {
  it('reports healthy when the database answers', async () => {
    await api().get('/health').expect(200);
  });

  it('the database schema comes from the migrations', async () => {
    const rows: { name: string }[] = await db.query(
      'SELECT name FROM migrations',
    );
    expect(rows.map((row) => row.name)).toContain('InitialSchema1796941443058');
  });

  it('refuses a request without a token', async () => {
    await api().get('/wallets/me').expect(401);
  });

  it('FR-1/FR-3: a new customer gets an empty wallet', async () => {
    const { token } = await newCustomer();
    expect(await wallet(token)).toEqual({ available: 0, held: 0 });
  });

  it('FR-4/FR-5: a top-up raises the balance and writes a ledger entry', async () => {
    const { token, id } = await newCustomer();
    await topUp(token, '500.00');

    expect((await wallet(token)).available).toBe(500);
    const entries: { count: string }[] = await db.query(
      `SELECT COUNT(*) AS count FROM wallet_ledger_entries e
       JOIN wallets w ON w.id = e."walletId" WHERE w."customerId" = $1`,
      [id],
    );
    expect(Number(entries[0].count)).toBe(1);
  });

  it('FR-7: lists the billers', async () => {
    const { token } = await newCustomer();
    const response = await api()
      .get('/billers')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const names = (response.body as { name: string }[]).map(
      (biller) => biller.name,
    );
    expect(names).toEqual(
      expect.arrayContaining(['ElectroCo', 'AquaCo', 'TopUpNet']),
    );
  });

  it('FR-9: pays an electricity bill, wallet pays the bill plus the 2.50 fee', async () => {
    const { token } = await newCustomer();
    await topUp(token, '500.00');

    const response = await pay(
      token,
      await electricityServiceId(),
      'MTR-1234',
      '100.00',
    ).expect(201);

    expect(response.body.status).toBe('Completed');
    expect(response.body.feeAmount).toBe('2.50');
    expect(await wallet(token)).toEqual({ available: 397.5, held: 0 });
  });

  it('hard case 1 / FR-10: the same payment sent twice is charged once', async () => {
    const { token } = await newCustomer();
    await topUp(token, '500.00');
    const serviceId = await electricityServiceId();
    const key = randomUUID();

    const first = await pay(token, serviceId, 'MTR-1234', '100.00', key).expect(
      201,
    );
    const second = await pay(
      token,
      serviceId,
      'MTR-1234',
      '100.00',
      key,
    ).expect(201);

    expect(second.body.id).toBe(first.body.id);
    expect(await wallet(token)).toEqual({ available: 397.5, held: 0 });
    const payments: { count: string }[] = await db.query(
      'SELECT COUNT(*) AS count FROM payments WHERE "idempotencyKey" = $1',
      [key],
    );
    expect(Number(payments[0].count)).toBe(1);
  });

  it('FR-12: a refused payment gives the held money back', async () => {
    const { token } = await newCustomer();
    await topUp(token, '500.00');

    // The mock ElectroCo refuses meters that end in 9999
    const response = await pay(
      token,
      await electricityServiceId(),
      'MTR-9999',
      '100.00',
    ).expect(201);

    expect(response.body.status).toBe('Refunded');
    expect(await wallet(token)).toEqual({ available: 500, held: 0 });
  });

  it('hard case 4: two payments at the same moment, money for one: one succeeds, one is Rejected', async () => {
    const { token } = await newCustomer();
    await topUp(token, '150.00'); // enough for one payment of 102.50, not two
    const serviceId = await electricityServiceId();

    const [a, b] = await Promise.all([
      pay(token, serviceId, 'MTR-1234', '100.00'),
      pay(token, serviceId, 'MTR-1234', '100.00'),
    ]);

    const statuses = [a.body.status, b.body.status].sort(
      (x: string, y: string) => x.localeCompare(y),
    );
    expect(statuses).toEqual(['Completed', 'Rejected']);
    const balance = await wallet(token);
    expect(balance).toEqual({ available: 47.5, held: 0 });
    expect(balance.available).toBeGreaterThanOrEqual(0);
  });

  it('FR-18: a payment below 5 EGP is rejected with a clear reason', async () => {
    const { token } = await newCustomer();
    await topUp(token, '100.00');

    const response = await pay(
      token,
      await electricityServiceId(),
      'MTR-1234',
      '1.00',
    ).expect(201);

    expect(response.body.status).toBe('Rejected');
    expect(response.body.failureReason).toContain('at least 5.00 EGP');
    expect((await wallet(token)).available).toBe(100);
  });

  it('hard case 3: AquaCo refuses, payment fails, hold released, SMS gives the reason', async () => {
    const { token } = await newCustomer();
    await topUp(token, '500.00');

    // The mock water bill is 120.50 EGP, so paying 200 is refused with code E102
    const response = await pay(
      token,
      await serviceIdOf('AquaCo'),
      'ACC-1001',
      '200.00',
    ).expect(201);

    expect(response.body.status).toBe('Refunded');
    expect(await wallet(token)).toEqual({ available: 500, held: 0 });
    const sms = await waitForSms(response.body.id as number);
    expect(sms?.message).toContain(
      'failed: The amount is higher than your water bill',
    );
    expect(sms?.message).toContain('is back in your wallet');
  });
});
