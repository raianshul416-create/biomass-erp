import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DispatchesService } from './dispatches.service';
import { CreateDispatchDto, SettleDispatchDto } from './dto/dispatch.dto';

@Controller('dispatches')
export class DispatchesController {
  constructor(private readonly dispatches: DispatchesService) {}

  @Post()
  create(@Body() dto: CreateDispatchDto) {
    return this.dispatches.create(dto);
  }

  @Get()
  findAll() {
    return this.dispatches.findAll();
  }

  @Post(':id/settle')
  settle(@Param('id') id: string, @Body() dto: SettleDispatchDto) {
    return this.dispatches.settle(id, dto);
  }
}