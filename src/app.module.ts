import { Module } from '@nestjs/common';
import { CoreModule } from './core.module';
import { CustomersModule } from './customers/customers.module';
import { AuthModule } from './auth/auth.module';
@Module({
  imports: [CoreModule, CustomersModule, AuthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
