import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Customer } from '../entities/customer.entity';

@Injectable()
export class FindCustomerByEmailUsecase {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async execute(email: string): Promise<CustomerResponseDto | null> {
    const customer = await this.customers.findOneBy({ email });

    if (!customer) {
      return null;
    }

    return plainToInstance(CustomerResponseDto, customer);
  }
}
