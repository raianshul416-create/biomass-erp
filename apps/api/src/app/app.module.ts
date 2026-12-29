import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { BuyersController } from './buyers/buyers.controller';
import { BuyersService } from './buyers/buyers.service';
import { DispatchesController } from './dispatches/dispatches.controller';
import { DispatchesService } from './dispatches/dispatches.service';

@Module({
  imports: [],
  controllers: [AppController,BuyersController,DispatchesController],
  providers: [AppService, PrismaService,BuyersService,DispatchesService],
  exports: [PrismaService],
})
export class AppModule {}