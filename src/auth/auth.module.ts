import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterUsecase } from './use-cases/register.usecase';
import { LoginUsecase } from './use-cases/login.usecase';
import { GenerateTokenUsecase } from './use-cases/generate-token.usecase';
import { RefreshTokenUsecase } from './use-cases/refresh-token.usecase';
import { CustomersModule } from '../customers/customers.module';
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.getOrThrow('jwtSecret'),
          signOptions: { expiresIn: configService.getOrThrow('expiresIn') },
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([RefreshToken]),
    CustomersModule
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RegisterUsecase,
    LoginUsecase,
    GenerateTokenUsecase,
    RefreshTokenUsecase,
  ],
})
export class AuthModule {}
