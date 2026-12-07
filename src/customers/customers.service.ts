import { Injectable } from '@nestjs/common';
import { CustomerCreationDto } from './dtos/customer.creation.dto';
import { CustomerResponseDto } from './dtos/customer-response.dto';
import { CreateCustomerUsecase } from './usecases/create-customer.usecase';
import { FindCustomerByEmailUsecase } from './usecases/find-customer-by-email.usecase';
import { VerifyUsecase } from './usecases/verify.usecase';
import { BlockCustomerUsecase } from './usecases/block-customer.usecase';
import { UnblockCustomerUsecase } from './usecases/unblock-customer.usecase';

@Injectable()
export class CustomersService {
  constructor(
    private readonly createCustomerUsecase: CreateCustomerUsecase,
    private readonly findCustomerByEmailUsecase: FindCustomerByEmailUsecase,
    private readonly verifyUsecase: VerifyUsecase,
    private readonly blockCustomerUsecase: BlockCustomerUsecase,
    private readonly unblockCustomerUsecase: UnblockCustomerUsecase,
  ) {}

  create(body: CustomerCreationDto): Promise<CustomerResponseDto> {
    return this.createCustomerUsecase.execute(body);
  }

  findByEmail(email: string): Promise<CustomerResponseDto | null> {
    return this.findCustomerByEmailUsecase.execute(email);
  }

  verify(id: number): Promise<CustomerResponseDto> {
    return this.verifyUsecase.execute(id);
  }

  block(id: number): Promise<CustomerResponseDto> {
    return this.blockCustomerUsecase.execute(id);
  }

  unblock(id: number): Promise<CustomerResponseDto> {
    return this.unblockCustomerUsecase.execute(id);
  }
}
