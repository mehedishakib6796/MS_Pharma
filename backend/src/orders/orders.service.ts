import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { Medicine } from '../medicines/entities/medicine.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Medicine)
    private readonly medicineRepository: Repository<Medicine>,
  ) {}

  // ১. নতুন অর্ডার তৈরি ও লাইভ স্টক আপডেট করা
  async create(createOrderDto: CreateOrderDto) {
    // স্টকের পর্যাপ্ততা যাচাই ও মাইনাস করা
    for (const item of createOrderDto.items) {
      const medicine = await this.medicineRepository.findOneBy({ id: item.medicineId });
      if (!medicine) {
        throw new BadRequestException(`Medicine with ID #${item.medicineId} not found!`);
      }
      if (medicine.stock < item.quantity) {
        throw new BadRequestException(`Not enough stock for ${medicine.name}!`);
      }
      medicine.stock -= item.quantity;
      await this.medicineRepository.save(medicine);
    }

    // ডাটাবেজে অর্ডার সেভ করা
    const newOrder = this.orderRepository.create(createOrderDto);
    return await this.orderRepository.save(newOrder);
  }

  // ২. সব অর্ডার দেখা
  async findAll() {
    return await this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  // ৩. একটি নির্দিষ্ট অর্ডার খুঁজে বের করা
  async findOne(id: number) {
    return await this.orderRepository.findOneBy({ id });
  }

  // ৪. অর্ডার আপডেট করা (টাইপস্ক্রিপ্ট এরর-ফ্রি ইমপ্লিমেন্টেশন)
  async update(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    if (!order) {
      throw new BadRequestException(`Order #${id} not found!`);
    }

    // `as any` কাস্টিং এর মাধ্যমে DTO এবং TypeORM Entity এর টাইপ মিসম্যাচ এরর ফিক্স করা হয়েছে
    const updatedOrder = this.orderRepository.merge(order, updateOrderDto as any);
    return await this.orderRepository.save(updatedOrder);
  }

  // ৫. অর্ডার ডিলিট করা
  async remove(id: number) {
    const order = await this.findOne(id);
    if (!order) {
      throw new BadRequestException(`Order #${id} not found!`);
    }
    await this.orderRepository.delete(id);
    return { deleted: true, message: `Order #${id} removed successfully` };
  }
}