import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Customer } from '../entities/customer.entity';

@Injectable()
export class UnblockCustomerUsecase {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async execute(id: number): Promise<CustomerResponseDto> {
    const customer = await this.customers.findOneBy({ id });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (customer.isBlocked || customer.blockedUntil) {
      customer.isBlocked = false;
      customer.blockedUntil = null;
      await this.customers.save(customer);
    }

    return plainToInstance(CustomerResponseDto, customer, {
      excludeExtraneousValues: true,
    });
  }
}
