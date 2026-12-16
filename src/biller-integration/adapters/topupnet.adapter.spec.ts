import http from 'node:http';
import { describe, it, expect } from 'vitest';
import { TopUpNetAdapter, TopUpNetCallbackHandler } from './topupnet.adapter.js';

const SECRET = 'biller-callback-dev-secret';

describe('TopUpNetAdapter', () => {
  const adapter = new TopUpNetAdapter('http://localhost:4003');

  it('has no bill: the customer chooses the amount', async () => {
    expect(await adapter.inquire()).toBeNull();
  });

  it('sends a top-up and TopUpNet says ACCEPTED', async () => {
    const outcome = await adapter.pay({ reference: 'PL-201', input: { phoneNumber: '01012345678' }, amount: '50.00', callbackUrl: 'http://localhost:4003/test-inbox' });
    expect(outcome).toEqual({ result: 'ACCEPTED' });
  });

  it('reads SUCCESS and FAILURE callbacks (same body as POST /payments/callback)', () => {
    expect(adapter.decodeCallback({ reference: 'PL-1', result: 'SUCCESS' })).toEqual({ reference: 'PL-1', outcome: 'CONFIRMED' });
    expect(adapter.decodeCallback({ reference: 'PL-2', result: 'FAILURE', reason: 'Not prepaid' }))
      .toEqual({ reference: 'PL-2', outcome: 'REFUSED', reason: 'Not prepaid' });
  });

  it('refuses a callback without the right secret', () => {
    const handler = new TopUpNetCallbackHandler(adapter, SECRET);
    expect(() => handler.handle('wrong', { reference: 'PL-3', result: 'SUCCESS' })).toThrow('Bad callback secret');
  });

  it('hard case 6: TopUpNet calls back twice, only the first one counts', async () => {
    const handler = new TopUpNetCallbackHandler(adapter, SECRET);
    const results: string[] = [];

    const paylink = http.createServer((req, res) => {
      let text = '';
      req.on('data', (piece) => (text += piece));
      req.on('end', () => {
        results.push(handler.handle(req.headers['x-biller-secret'] as string, JSON.parse(text)));
        res.end();
      });
    });
    await new Promise<void>((resolve) => paylink.listen(4010, resolve));

    await adapter.pay({ reference: 'PL-202', input: { phoneNumber: '01012345222' }, amount: '50.00', callbackUrl: 'http://localhost:4010/callback' });
    await new Promise((resolve) => setTimeout(resolve, 7000));
    paylink.close();

    expect(results).toEqual(['APPLIED', 'DUPLICATE_IGNORED']);
  }, 15000);
});