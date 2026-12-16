import { Injectable } from '@nestjs/common';
import { RegisterDto } from '../dtos/register.dto';
import { CustomersService } from '../../customers/customers.service';
import { GenerateTokenUsecase } from './generate-token.usecase';
import { AuthResponseDto } from '../dtos/auth-response.dto';

@Injectable()
export class RegisterUsecase {
  constructor(
    private readonly customersService: CustomersService,
    private readonly generateTokenUsecase: GenerateTokenUsecase,
  ) {}

  async execute(body: RegisterDto): Promise<AuthResponseDto> {
    const createdCustomer = await this.customersService.create(body);
    const tokens: AuthResponseDto = await this.generateTokenUsecase.execute(
      createdCustomer.id.toString(),
    );
    return {
      ...tokens,
      createdAt: createdCustomer.createdAt,
    };
  }
}
