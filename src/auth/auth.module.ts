import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterUsecase } from './use-cases/register.usecase';
import { LoginUsecase } from './use-cases/login.usecase';
import { GenerateTokenUsecase } from './use-cases/generate-token.usecase';
import { RefreshTokenUsecase } from './use-cases/refresh-token.usecase';
import { CustomersModule } from '../customers/customers.module';
import { Customer } from '../customers/entities/customer.entity';
import { AuthGuard } from './guards/authentication.guard';
import { AuthorizeGuard } from './guards/authorize.guard';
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
    TypeOrmModule.forFeature([RefreshToken, Customer]),
    CustomersModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RegisterUsecase,
    LoginUsecase,
    GenerateTokenUsecase,
    RefreshTokenUsecase,
    AuthGuard,
    AuthorizeGuard,
    { provide: APP_GUARD, useExisting: AuthGuard },
    { provide: APP_GUARD, useExisting: AuthorizeGuard },
  ],
})
export class AuthModule {}
