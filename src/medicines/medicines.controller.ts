import { Controller, Post, Body, Get, Patch, Delete, Param, UseGuards } from '@nestjs/common';
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto'; // যদি DTO না থাকে, নিচে সাধারণ অবজেক্ট দিয়েও করতে পারবেন
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; 

@Controller('medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  // 👇 এক ক্লিকে ডাটাবেজে ওষুধ অটো-লোড (Seed) করার নতুন অ্যান্ডপয়েন্ট
  @Post('seed')
  async seedMedicines() {
    return this.medicinesService.seedMedicines();
  }

  @Post()
  async create(@Body() createMedicineDto: CreateMedicineDto) {
    return this.medicinesService.create(createMedicineDto);
  }

  @Get()
  async findAll() {
    return this.medicinesService.findAll();
  }

  // 👇 এডিট/আপডেটের জন্য অ্যান্ডপয়েন্ট
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateData: Partial<CreateMedicineDto>) {
    return this.medicinesService.update(+id, updateData);
  }

  // 👇 ডিলিট করার জন্য অ্যান্ডপয়েন্ট
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.medicinesService.remove(+id);
  }
}