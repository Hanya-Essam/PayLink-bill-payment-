import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { Wallet } from '../wallets/entities/wallet.entity';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CreateCustomerUsecase } from './usecases/create-customer.usecase';
import { FindCustomerByEmailUsecase } from './usecases/find-customer-by-email.usecase';
import { VerifyUsecase } from './usecases/verify.usecase';
import { BlockCustomerUsecase } from './usecases/block-customer.usecase';
import { UnblockCustomerUsecase } from './usecases/unblock-customer.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Wallet])],
  controllers: [CustomersController],
  providers: [
    CustomersService,
    CreateCustomerUsecase,
    FindCustomerByEmailUsecase,
    VerifyUsecase,
    BlockCustomerUsecase,
    UnblockCustomerUsecase,
  ],
  exports: [CustomersService],
})
export class CustomersModule {}