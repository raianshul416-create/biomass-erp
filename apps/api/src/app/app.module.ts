import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { BuyersController } from './buyers/buyers.controller';
import { BuyersService } from './buyers/buyers.service';

@Module({
  imports: [],
  controllers: [AppController,BuyersController],
  providers: [AppService, PrismaService,BuyersService],
  exports: [PrismaService],
})
export class AppModule {}