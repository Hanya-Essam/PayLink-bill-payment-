import { Module } from '@nestjs/common';
import { CoreModule } from './core.module';
import { CustomersModule } from './customers/customers.module';
import { AuthModule } from './auth/auth.module';
import { WalletsModule } from './wallets/wallets.module';
import { CatalogModule } from './catalog/catalog.module.js';
import { FeesModule } from './fees/fees.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PaymentsModule } from './payments/payments.module.js';
@Module({
  imports: [
    CoreModule,
    CustomersModule,
    WalletsModule,
    AuthModule,
    CatalogModule,
    FeesModule,
    NotificationsModule,
    PaymentsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
