import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { plainToInstance } from 'class-transformer';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from '../entities/refresh-token.entity';
import { hashToken } from '../utils/token-hash.util';

@Injectable()
export class GenerateTokenUsecase {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly configService: ConfigService,
  ) {}
  async execute(userId: string): Promise<AuthResponseDto> {
    const accessToken = await this.jwtService.signAsync({ userId });
    const refreshToken = await this.jwtService.signAsync(
      { userId, type: 'refreshToken' },
      { expiresIn: this.configService.getOrThrow('refreshTokenExpiration') },
    );
    const hashedRefreshToken = hashToken(refreshToken);
    await this.refreshTokenRepository.upsert(
      { userId, refreshToken: hashedRefreshToken },
      ['userId'],
    );
    return plainToInstance(AuthResponseDto, { accessToken, refreshToken });
  }
}
