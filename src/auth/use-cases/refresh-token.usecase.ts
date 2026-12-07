import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { RefreshToken } from '../entities/refresh-token.entity';
import { GenerateTokenUsecase } from './generate-token.usecase';
import { plainToInstance } from 'class-transformer';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { tokenMatchesHash } from '../utils/token-hash.util';

@Injectable()
export class RefreshTokenUsecase {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly generateTokenUsecase: GenerateTokenUsecase,
  ) {}
  async execute(body: RefreshTokenDto) {
    let decodedToken;
    try {
      decodedToken = await this.jwtService.verifyAsync(body.refreshToken);
      if (decodedToken.type != 'refreshToken') {
        throw new ForbiddenException('Invalid refresh token');
      }
    } catch {
      throw new ForbiddenException('Invalid refresh token');
    }

    const existedRefreshTokenDoc = await this.refreshTokenRepository.findOneBy({
      userId: decodedToken.userId,
    });

    if (!existedRefreshTokenDoc) {
      throw new ForbiddenException('Invalid refresh Token');
    }
    const isRefreshTokenMatched = tokenMatchesHash(
      body.refreshToken,
      existedRefreshTokenDoc.refreshToken,
    );
    if (!isRefreshTokenMatched) {
      throw new ForbiddenException('Invalid refresh token');
    }
    const { accessToken, refreshToken } =
      await this.generateTokenUsecase.execute(decodedToken.userId);
    return plainToInstance(AuthResponseDto, { accessToken, refreshToken });
  }
}
