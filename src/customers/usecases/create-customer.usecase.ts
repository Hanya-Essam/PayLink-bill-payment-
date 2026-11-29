import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { CustomerCreationDto } from '../dtos/customer.creation.dto';
import { CustomerResponseDto } from '../dtos/customer-response.dto';

@Injectable()
export class CreateCustomerUsecase {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async execute(body: CustomerCreationDto): Promise<CustomerResponseDto> {
    const existingCustomer = await this.customers.findOne({
      where: [{ email: body.email }, { phoneNumber: body.phoneNumber }],
    });

    if (existingCustomer) {
      throw new ConflictException('A customer with this email or phone number already exists.');
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);
    const customer = this.customers.create({
      ...body,
      password: hashedPassword,
    });

    const savedCustomer = await this.customers.save(customer);
    return plainToInstance(CustomerResponseDto, savedCustomer, {
      excludeExtraneousValues: true,
    });
  }
}