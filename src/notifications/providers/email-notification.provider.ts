import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { NotificationChannel } from '../entities/notification.entity.js';
import {
  NotificationProvider,
  NotificationProviderResult,
} from './notification-provider.interface.js';

@Injectable()
export class EmailNotificationProvider implements NotificationProvider {
  readonly channel = NotificationChannel.EMAIL;

  constructor(private readonly configService: ConfigService) {}

  async deliver(
    recipient: string,
    message: string,
  ): Promise<NotificationProviderResult> {
    const host = this.configService.get<string>('SMTP_HOST');
    const portValue = this.configService.get<string | number>('SMTP_PORT');
    const secureValue = this.configService.get<string | boolean>('SMTP_SECURE');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    const senderEmail = this.configService.get<string>('SMTP_FROM_EMAIL');
    const senderName =
      this.configService.get<string>('SMTP_FROM_NAME') ?? 'PayLink';

    const port = typeof portValue === 'number'
      ? portValue
      : Number.parseInt(portValue ?? '', 10);
    const secure =
      typeof secureValue === 'boolean'
        ? secureValue
        : typeof secureValue === 'string'
          ? secureValue.toLowerCase() === 'true'
          : undefined;

    if (!host || !Number.isInteger(port) || !user || !pass || !senderEmail) {
      return { delivered: false, error: 'SMTP configuration is missing' };
    }

    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: secure ?? (port === 465),
        auth: { user, pass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
      });

      const accepted = await transporter.sendMail({
        from: { name: senderName, address: senderEmail },
        to: recipient,
        subject: 'PayLink payment notification',
        text: message,
        html: `<p>${this.escapeHtml(message)}</p>`,
      });

      if (!accepted.accepted || accepted.accepted.length === 0) {
        return {
          delivered: false,
          error: 'SMTP server rejected the email recipient',
        };
      }
      return { delivered: true };
    } catch (error) {
      if (error instanceof Error) {
        if ('code' in error && error.code === 'EAUTH') {
          return {
            delivered: false,
            error: 'SMTP authentication failed; check SMTP_USER and SMTP_PASS',
          };
        }
        if ('code' in error && error.code === 'EENVELOPE') {
          return {
            delivered: false,
            error: 'SMTP rejected the sender or recipient address',
          };
        }
        if (
          'responseCode' in error &&
          typeof error.responseCode === 'number' &&
          error.responseCode < 500
        ) {
          return {
            delivered: false,
            error: 'SMTP server rejected the email',
          };
        }
        const timeoutError =
          /timeout|timed out/i.test(error.message) ||
          /ETIMEDOUT|ESOCKET/i.test(error.message);
        const errorCode =
          'code' in error && typeof error.code === 'string'
            ? ` (${error.code})`
            : '';
        return {
          delivered: false,
          error: timeoutError
            ? 'SMTP request timed out'
            : `SMTP network request failed${errorCode}`,
        };
      }
      return { delivered: false, error: 'SMTP network request failed' };
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
