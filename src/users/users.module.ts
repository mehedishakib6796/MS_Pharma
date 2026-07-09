import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller'; // এটি ইমপোর্ট হয়েছে কি না দেখুন
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController], // এখানে কন্ট্রোলারটি অবশ্যই থাকতে হবে
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}