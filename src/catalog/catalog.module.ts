import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Biller } from './entities/biller.entity.js';
import { Service } from './entities/service.entity.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { BillerCatalogSeed } from './seed/biller-catalog.seed.js';
import { CreateBillerUsecase } from './usecases/create-biller.usecase.js';
import { CreateServiceUsecase } from './usecases/create-service.usecase.js';
import { GetBillerServicesUsecase } from './usecases/get-biller-services.usecase.js';
import { GetBillersUsecase } from './usecases/get-billers.usecase.js';
import { UpdateBillerUsecase } from './usecases/update-biller.usecase.js';
import { UpdateServiceUsecase } from './usecases/update-service.usecase.js';

@Module({
  imports: [TypeOrmModule.forFeature([Biller, Service])],
  controllers: [CatalogController],
  providers: [
    CatalogService,
    BillerCatalogSeed,
    GetBillersUsecase,
    GetBillerServicesUsecase,
    CreateBillerUsecase,
    UpdateBillerUsecase,
    CreateServiceUsecase,
    UpdateServiceUsecase,
  ],
  exports: [CatalogService],
})
export class CatalogModule {}
