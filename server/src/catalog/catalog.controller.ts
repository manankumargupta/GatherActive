import { Controller, Get } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

@Controller('api')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('venues')
  findVenues() {
    return this.catalogService.findVenues();
  }

  @Get('categories')
  findCategories() {
    return this.catalogService.findCategories();
  }
}