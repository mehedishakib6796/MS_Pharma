import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Medicine } from './entities/medicine.entity';
import { CreateMedicineDto } from './dto/create-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(
    @InjectRepository(Medicine)
    private readonly medicineRepository: Repository<Medicine>,
  ) {}

  async create(createMedicineDto: CreateMedicineDto): Promise<Medicine> {
    const newMedicine = this.medicineRepository.create(createMedicineDto);
    return this.medicineRepository.save(newMedicine);
  }

  async findAll(): Promise<Medicine[]> {
    return this.medicineRepository.find();
  }

  // ডাটাবেজে আপডেট করার লজিক
  async update(id: number, updateData: Partial<CreateMedicineDto>): Promise<Medicine> {
    const medicine = await this.medicineRepository.findOne({ where: { id } });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }
    
    Object.assign(medicine, updateData);
    return this.medicineRepository.save(medicine);
  }

  // ডাটাবেজ থেকে ডিলিট করার লজিক
  async remove(id: number): Promise<{ message: string }> {
    const medicine = await this.medicineRepository.findOne({ where: { id } });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }

    await this.medicineRepository.remove(medicine);
    return { message: `Medicine with ID ${id} successfully deleted` };
  }

  // আপনার চাহিদামত ২০০০ স্টকসহ অটো-লোড লজিক
  async seedMedicines(): Promise<{ success: boolean; message: string }> {
    const initialMedicines = [
      { name: 'Dermafin 250 mg', group: 'Terbinafine BP', price: 7.00, stock: 2000 },
      { name: 'Ace Plus', group: 'Paracetamol', price: 5.00, stock: 2000 },
      { name: 'Napa Extra', group: 'Paracetamol', price: 4.00, stock: 2000 },
      { name: 'Coralcal-D', group: 'Calcium 500mg', price: 120.00, stock: 2000 },
      { name: 'Sergel 20 mg', group: 'Esomeprazole', price: 7.00, stock: 2000 },
      { name: 'Seclo 20 mg', group: 'Omeprazole', price: 6.00, stock: 2000 },
      { name: 'Alatrol 10 mg', group: 'Cetirizine', price: 3.50, stock: 2000 },
      { name: 'Fexo 120 mg', group: 'Fexofenadine', price: 9.00, stock: 2000 },
      { name: 'Monas 10 mg', group: 'Montelukast', price: 16.00, stock: 2000 }
    ];

    for (const med of initialMedicines) {
      const exists = await this.medicineRepository.findOne({ where: { name: med.name } });

      if (!exists) {
        const newMed = this.medicineRepository.create(med);
        await this.medicineRepository.save(newMed);
      }
    }

    return { 
      success: true, 
      message: 'Database successfully seeded with 2000 units stock each!' 
    };
  }
}