import { Controller, Patch } from '@nestjs/common';
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {

    constructor(private readonly customerService:CustomersService){}

    @Patch()
    verify(){
        return this.customerService.verify();
    }
}
