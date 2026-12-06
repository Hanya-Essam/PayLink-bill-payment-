import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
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
  findByEmail(@Body() body: CustomerVerificationDto) {
    return this.customerService.findByEmail(body.email);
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
}
