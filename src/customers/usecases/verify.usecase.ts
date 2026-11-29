import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Customer } from '../entities/customer.entity';

@Injectable()
export class VerifyUsecase {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async execute(email: string): Promise<CustomerResponseDto> {
    const customer = await this.customers.findOneBy({ email });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (!customer.isVerified) {
      customer.isVerified = true;
      await this.customers.save(customer);
    }

    return plainToInstance(CustomerResponseDto, customer, {
      excludeExtraneousValues: true,
    });
  }
}