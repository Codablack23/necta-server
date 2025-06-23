/* eslint-disable prettier/prettier */
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ServicesService } from './services.service';
// import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
// import { OnboardingInCompleteGuard } from 'src/guards/onboarding/completed.guard';


@Controller('services')
@UseGuards()
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  async getServices(){
    return this.servicesService.getAllServices()
  }

  @Get("/seed")
  async seedWorkers(){
    return this.servicesService.seedServiceList()
  }
}
