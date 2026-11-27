import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicinesModule } from './medicines/medicines.module';
import { Medicine } from './medicines/entities/medicine.entity';
import { UsersModule } from './users/users.module';
import { User } from './users/entities/user.entity';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
import { Order } from './orders/entities/order.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: 'postgresql://neondb_owner:npg_cIeLvNT1ij8r@ep-broad-rain-atme3fvb-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
      autoLoadEntities: true, // এটি সত্য থাকলে সব ইমপোর্ট করা এনটিটি অটোমেটিক লোড হবে
      entities: [Medicine, User, Order], // সব এনটিটি এখানে যোগ করুন
      synchronize: true,
      ssl: { rejectUnauthorized: false },
    }),
    MedicinesModule,
    UsersModule,
    AuthModule,
    OrdersModule, // এটি অবশ্যই যোগ করতে হবে
  ],
})
export class AppModule {}