import { BadRequestException, Injectable } from '@nestjs/common';
import { LoginDto } from '../dtos/login.dto';
import bcrypt from 'bcryptjs';
import { CustomersService } from '../../customers/customers.service';
import { GenerateTokenUsecase } from './generate-token.usecase';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class LoginUsecase {
  constructor(
    private readonly customersService: CustomersService,
    private readonly generateTokenUsecase: GenerateTokenUsecase,
  ) {}

  async execute(body: LoginDto): Promise<AuthResponseDto> {
    const customer = await this.customersService.findByEmail(body.email);
    if (!customer) {
      throw new BadRequestException('Invalid credentials');
    }
    const passwordChecked = await bcrypt.compare(
      body.password,
      customer.password,
    );
    if (!passwordChecked) {
      throw new BadRequestException('Invalid credentials');
    }
    const { accessToken, refreshToken } =
      await this.generateTokenUsecase.execute(customer.id.toString());
    return plainToInstance(AuthResponseDto, { accessToken, refreshToken });
  }
}
