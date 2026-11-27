import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from './entities/order.entity';
import { Medicine } from '../medicines/entities/medicine.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, Medicine]), 
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}