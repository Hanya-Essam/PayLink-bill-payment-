import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CustomersService } from './customers.service';
import { CustomerVerificationDto } from './dtos/customer-verification.dto';
import { CustomerResponseDto } from './dtos/customer-response.dto';
import { Authorize } from '../auth/decorators/authorize.decorator';
import { ROLES } from '../common/constants/roles.constant';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customerService: CustomersService) {}

  @Get()
  @Authorize(ROLES.ADMIN, ROLES.SUPPORT_EMPLOYEE)
  async findByEmail(
    @Body() body: CustomerVerificationDto,
  ): Promise<CustomerResponseDto | null> {
    const customer = await this.customerService.findByEmail(body.email);
    return customer
      ? plainToInstance(CustomerResponseDto, customer, {
          excludeExtraneousValues: true,
        })
      : null;
  }

  @Patch(':id/verify')
  @Authorize(ROLES.ADMIN)
  verify(@Param('id', ParseIntPipe) id: number): Promise<CustomerResponseDto> {
    return this.customerService.verify(id);
  }

  @Patch(':id/block')
  @Authorize(ROLES.SUPPORT_EMPLOYEE)
  block(@Param('id', ParseIntPipe) id: number): Promise<CustomerResponseDto> {
    return this.customerService.block(id);
  }

  @Patch(':id/unblock')
  @Authorize(ROLES.SUPPORT_EMPLOYEE)
  unblock(@Param('id', ParseIntPipe) id: number): Promise<CustomerResponseDto> {
    return this.customerService.unblock(id);
  }
}
