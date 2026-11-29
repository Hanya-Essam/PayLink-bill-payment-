import { Injectable } from '@nestjs/common';
import { VerifyUsecase } from './usecases/verify.usecase';

@Injectable()
export class CustomersService {
    constructor(private readonly verifyUsecase:VerifyUsecase){}
    async verify(){
        return this.verifyUsecase.execute()
    }
}
