import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Authorize } from '../auth/decorators/authorize.decorator.js';
import { ROLES } from '../common/constants/roles.constant.js';
import { RunReconciliationDto } from './dtos/run-reconciliation.dto.js';
import { ReconciliationService } from './reconciliation.service.js';

@Controller('reconciliation')
export class ReconciliationController {
  constructor(private readonly reconciliation: ReconciliationService) {}

  @Post('reports')
  @Authorize(ROLES.ADMIN, ROLES.SUPPORT_EMPLOYEE)
  run(@Body() body: RunReconciliationDto) {
    return this.reconciliation.run(body.billerName, body.settlementDate, body.csv);
  }

  @Get('reports')
  @Authorize(ROLES.ADMIN, ROLES.SUPPORT_EMPLOYEE)
  list() {
    return this.reconciliation.listReports();
  }

  @Get('reports/:id')
  @Authorize(ROLES.ADMIN, ROLES.SUPPORT_EMPLOYEE)
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.reconciliation.getReport(id);
  }
}
