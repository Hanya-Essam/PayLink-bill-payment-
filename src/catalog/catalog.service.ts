import { Injectable } from '@nestjs/common';
import { CreateBillerDto } from './dtos/create-biller.dto.js';
import { CreateServiceDto } from './dtos/create-service.dto.js';
import { UpdateBillerDto } from './dtos/update-biller.dto.js';
import { UpdateServiceDto } from './dtos/update-service.dto.js';
import { Biller } from './entities/biller.entity.js';
import { Service } from './entities/service.entity.js';
import { CreateBillerUsecase } from './usecases/create-biller.usecase.js';
import { CreateServiceUsecase } from './usecases/create-service.usecase.js';
import { GetBillerServicesUsecase } from './usecases/get-biller-services.usecase.js';
import { GetBillersUsecase } from './usecases/get-billers.usecase.js';
import { UpdateBillerUsecase } from './usecases/update-biller.usecase.js';
import { UpdateServiceUsecase } from './usecases/update-service.usecase.js';

@Injectable()
export class CatalogService {
  constructor(
    private readonly getBillersUsecase: GetBillersUsecase,
    private readonly getBillerServicesUsecase: GetBillerServicesUsecase,
    private readonly createBillerUsecase: CreateBillerUsecase,
    private readonly updateBillerUsecase: UpdateBillerUsecase,
    private readonly createServiceUsecase: CreateServiceUsecase,
    private readonly updateServiceUsecase: UpdateServiceUsecase,
  ) {}

  listBillers(includeInactive: boolean): Promise<Biller[]> {
    return this.getBillersUsecase.execute(includeInactive);
  }

  listServices(
    billerId: number,
    includeInactive: boolean,
  ): Promise<Service[]> {
    return this.getBillerServicesUsecase.execute(billerId, includeInactive);
  }

  createBiller(body: CreateBillerDto): Promise<Biller> {
    return this.createBillerUsecase.execute(body);
  }

  updateBiller(id: number, body: UpdateBillerDto): Promise<Biller> {
    return this.updateBillerUsecase.execute(id, body);
  }

  createService(billerId: number, body: CreateServiceDto): Promise<Service> {
    return this.createServiceUsecase.execute(billerId, body);
  }

  updateService(id: number, body: UpdateServiceDto): Promise<Service> {
    return this.updateServiceUsecase.execute(id, body);
  }
}
