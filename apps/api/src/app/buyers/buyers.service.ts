import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBuyerDto } from './dto/create-buyer.dto';

@Injectable()
export class BuyersService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBuyerDto) {
    const { terms, ...buyer } = dto;
    return this.prisma.buyer.create({
      data: {
        ...buyer,
        terms: {
          create: terms ?? { baseRate: 0 },
        },
      },
      include: { terms: true },
    });
  }

  findAll() {
    return this.prisma.buyer.findMany({
      where: { isActive: true },
      include: {
        terms: { where: { isActive: true }, orderBy: { effectiveFrom: 'desc' } },
      },
      orderBy: { name: 'asc' },
    });
  }
}