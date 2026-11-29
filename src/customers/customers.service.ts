import { Injectable } from '@nestjs/common';
import { CustomerCreationDto } from './dtos/customer.creation.dto';
import { CustomerResponseDto } from './dtos/customer-response.dto';
import { CreateCustomerUsecase } from './usecases/create-customer.usecase';
import { FindCustomerByEmailUsecase } from './usecases/find-customer-by-email.usecase';
import { VerifyUsecase } from './usecases/verify.usecase';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomersService {
  constructor(
    private readonly createCustomerUsecase: CreateCustomerUsecase,
    private readonly findCustomerByEmailUsecase: FindCustomerByEmailUsecase,
    private readonly verifyUsecase: VerifyUsecase,
  ) {}

  create(body: CustomerCreationDto): Promise<CustomerResponseDto> {
    return this.createCustomerUsecase.execute(body);
  }

  findByEmail(email: string): Promise<CustomerResponseDto | null> {
    return this.findCustomerByEmailUsecase.execute(email);
  }

  verify(email: string): Promise<CustomerResponseDto> {
    return this.verifyUsecase.execute(email);
  }
}
