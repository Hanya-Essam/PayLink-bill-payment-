import { Module } from '@nestjs/common';
import { CoreModule } from './core.module';
import { CustomersModule } from './customers/customers.module';
import { AuthModule } from './auth/auth.module';
import { WalletsModule } from './wallets/wallets.module';
import { CatalogModule } from './catalog/catalog.module.js';
import { FeesModule } from './fees/fees.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { BillerIntegrationModule } from './biller-integration/biller-integration.module.js';
import { AuditModule } from './audit/audit.module.js';
import { EventsModule } from './events/events.module.js';
import { ReconciliationModule } from './reconciliation/reconciliation.module.js';
import { HealthModule } from './health/health.module.js';

@Module({
  imports: [
    CoreModule,
    EventsModule,
    CustomersModule,
    WalletsModule,
    AuthModule,
    CatalogModule,
    FeesModule,
    NotificationsModule,
    PaymentsModule,
    BillerIntegrationModule,
    AuditModule,
    ReconciliationModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}