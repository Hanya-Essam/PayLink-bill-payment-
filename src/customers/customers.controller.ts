import {
  Body,
  Controller,
  Get,
  Patch,

} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomerVerificationDto } from './dtos/customer-verification.dto';
import { CustomerResponseDto } from './dtos/customer-response.dto';
@Controller('customers')
export class CustomersController {
  constructor(private readonly customerService: CustomersService) {}

 
  
  @Get()
  findByEmail(@Body() body:CustomerVerificationDto){
    return this.customerService.findByEmail(body.email);
  }
  @Patch()
  verify(@Body() body:CustomerVerificationDto):Promise<CustomerResponseDto> {
    return this.customerService.verify(body.email);
  }
}
