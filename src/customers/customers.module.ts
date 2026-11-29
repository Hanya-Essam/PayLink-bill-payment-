import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CreateCustomerUsecase } from './usecases/create-customer.usecase';
import { FindCustomerByEmailUsecase } from './usecases/find-customer-by-email.usecase';
import { VerifyUsecase } from './usecases/verify.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [CustomersController],
  providers: [
    CustomersService,
    CreateCustomerUsecase,
    FindCustomerByEmailUsecase,
    VerifyUsecase,
  ],
  exports: [CustomersService],
})
export class CustomersModule {}