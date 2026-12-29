import { Body, Controller, Get, Post } from '@nestjs/common';
import { BuyersService } from './buyers.service';
import { CreateBuyerDto } from './dto/create-buyer.dto';

@Controller('buyers')
export class BuyersController {
  constructor(private readonly buyers: BuyersService) {}

  @Post()
  create(@Body() dto: CreateBuyerDto) {
    return this.buyers.create(dto);
  }

  @Get()
  findAll() {
    return this.buyers.findAll();
  }
}