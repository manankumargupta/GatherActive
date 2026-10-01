import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async findVenues() {
    return this.prisma.venue.findMany({ orderBy: { name: 'asc' } });
  }

  async findCategories() {
    return this.prisma.eventCategory.findMany({ orderBy: { name: 'asc' } });
  }
}