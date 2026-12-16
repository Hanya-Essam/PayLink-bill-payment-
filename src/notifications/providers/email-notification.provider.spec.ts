import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailNotificationProvider } from './email-notification.provider.js';

const sendMail = vi.fn();
vi.mock('nodemailer', () => ({ createTransport: () => ({ sendMail }) }));

const smtp = {
  SMTP_HOST: 'smtp.test',
  SMTP_PORT: '587',
  SMTP_SECURE: 'false',
  SMTP_USER: 'user',
  SMTP_PASS: 'pass',
  SMTP_FROM_EMAIL: 'noreply@paylink.eg',
};
const provider = (values: Record<string, unknown> = smtp) =>
  new EmailNotificationProvider({ get: (key: string) => values[key] } as never);

function failWith(error: unknown) {
  sendMail.mockImplementation(async () => {
    throw error;
  });
}

describe('EmailNotificationProvider', () => {
  beforeEach(() => {
    sendMail.mockReset();
  });

  it('sends the email and escapes HTML in the message', async () => {
    sendMail.mockResolvedValue({ accepted: ['h@paylink.eg'] });

    expect(await provider().deliver('h@paylink.eg', 'Paid <b>350</b> & done')).toEqual({ delivered: true });
    expect(sendMail.mock.calls[0][0].html).toBe('<p>Paid &lt;b&gt;350&lt;/b&gt; &amp; done</p>');
  });

  it('missing SMTP settings -> not delivered, with a clear reason', async () => {
    expect(await provider({}).deliver('h@paylink.eg', 'x')).toEqual({
      delivered: false,
      error: 'SMTP configuration is missing',
    });
  });

  it('works with a numeric port and a boolean secure setting', async () => {
    sendMail.mockResolvedValue({ accepted: ['h@paylink.eg'] });

    expect(await provider({ ...smtp, SMTP_PORT: 465, SMTP_SECURE: true }).deliver('h@paylink.eg', 'x')).toEqual({
      delivered: true,
    });
  });

  it('the server accepted nobody', async () => {
    sendMail.mockResolvedValue({ accepted: [] });

    expect((await provider().deliver('h@paylink.eg', 'x')).error).toBe('SMTP server rejected the email recipient');
  });

  it.each([
    ['EAUTH', 'smtp error', 'SMTP authentication failed; check SMTP_USER and SMTP_PASS'],
    ['EENVELOPE', 'smtp error', 'SMTP rejected the sender or recipient address'],
    ['ETIMEDOUT', 'Connection timed out', 'SMTP request timed out'],
    ['ECONNREFUSED', 'smtp error', 'SMTP network request failed (ECONNREFUSED)'],
  ])('turns SMTP error %s into a clear reason', async (code, message, reason) => {
    failWith(Object.assign(new Error(message), { code }));

    expect(await provider().deliver('h@paylink.eg', 'x')).toEqual({ delivered: false, error: reason });
  });

  it('a 4xx answer from the server is a rejection', async () => {
    failWith(Object.assign(new Error('mailbox busy'), { responseCode: 450 }));

    expect((await provider().deliver('h@paylink.eg', 'x')).error).toBe('SMTP server rejected the email');
  });

  it('something that is not an Error is still handled', async () => {
    failWith('not an Error');

    expect((await provider().deliver('h@paylink.eg', 'x')).error).toBe('SMTP network request failed');
  });
});
