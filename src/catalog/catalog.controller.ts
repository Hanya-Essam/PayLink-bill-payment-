import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { Authorize } from '../auth/decorators/authorize.decorator.js';
import { IPrincipal } from '../auth/interfaces/principal.interface.js';
import { ROLES } from '../common/constants/roles.constant.js';
import { CreateBillerDto } from './dtos/create-biller.dto.js';
import { CreateServiceDto } from './dtos/create-service.dto.js';
import { UpdateBillerDto } from './dtos/update-biller.dto.js';
import { UpdateServiceDto } from './dtos/update-service.dto.js';
import { CatalogService } from './catalog.service.js';

type AuthenticatedRequest = Request & { currentCustomer?: IPrincipal };

@Controller('billers')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @Authorize(ROLES.USER, ROLES.ADMIN)
  listBillers(@Req() request: AuthenticatedRequest) {
    return this.catalogService.listBillers(
      request.currentCustomer?.role === ROLES.ADMIN,
    );
  }

  @Get(':id/services')
  @Authorize(ROLES.USER, ROLES.ADMIN)
  listServices(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.catalogService.listServices(
      id,
      request.currentCustomer?.role === ROLES.ADMIN,
    );
  }

  @Post()
  @Authorize(ROLES.ADMIN)
  createBiller(@Body() body: CreateBillerDto) {
    return this.catalogService.createBiller(body);
  }

  @Patch(':id')
  @Authorize(ROLES.ADMIN)
  updateBiller(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateBillerDto,
  ) {
    return this.catalogService.updateBiller(id, body);
  }

  @Post(':id/services')
  @Authorize(ROLES.ADMIN)
  createService(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateServiceDto,
  ) {
    return this.catalogService.createService(id, body);
  }

  @Patch('services/:id')
  @Authorize(ROLES.ADMIN)
  updateService(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateServiceDto,
  ) {
    return this.catalogService.updateService(id, body);
  }
}
