import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { IPrincipal } from '../interfaces/principal.interface';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    const request: Request & {
      currentCustomer?: IPrincipal;
    } = context.switchToHttp().getRequest();

    const token = request.headers.authorization?.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload = this.jwtService.verify(token);
      const currentCustomer = await this.buildCurrentCustomer(payload);
      if (!currentCustomer) {
        throw new UnauthorizedException('Invalid token');
      }
      request.currentCustomer = currentCustomer;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async buildCurrentCustomer(payload: {
    userId: string;
  }): Promise<IPrincipal | null> {
    const numericId = Number(payload.userId);
    if (!payload.userId || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    const customer = await this.customers.findOneBy({ id: numericId });
    if (!customer) {
      return null;
    }

    return {
      user: {
        _id: customer.id.toString(),
        name: customer.name,
        email: customer.email,
      },
      role: customer.role,
    };
  }
}
