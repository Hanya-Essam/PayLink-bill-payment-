import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import { DataSource, Repository } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { Customer } from '../entities/customer.entity';
import { CustomerCreationDto } from '../dtos/customer.creation.dto';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { Wallet } from '../../wallets/entities/wallet.entity';

@Injectable()
export class CreateCustomerUsecase {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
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

    const savedCustomer = await this.dataSource.transaction(async (manager) => {
      const createdCustomer = await manager
        .getRepository(Customer)
        .save(customer);
      await manager.getRepository(Wallet).save(
        manager.getRepository(Wallet).create({
          customer: createdCustomer,
          currency: 'EGP',
        }),
      );
      return createdCustomer;
    });
    return plainToInstance(CustomerResponseDto, savedCustomer, {
      excludeExtraneousValues: true,
    });
  }
}