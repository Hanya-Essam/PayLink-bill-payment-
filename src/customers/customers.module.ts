import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Customer } from "./entities/customer.entity";
import { CustomersService } from "./customers.service";
import { VerifyUsecase } from "./usecases/verify.usecase";

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [],
  providers: [CustomersService,VerifyUsecase],
})

export class CustomersModule{}