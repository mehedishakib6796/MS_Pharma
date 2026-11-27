import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // নতুন ইউজার তৈরি ও ডাটাবেজে সেভ
  async create(createUserDto: CreateUserDto) {
    // ইমেইল আগে থেকেই আছে কিনা চেক করা
    const existingUser = await this.findOneByEmail(createUserDto.email);
    if (existingUser) {
      throw new BadRequestException('Email already exists!');
    }

    // পাসওয়ার্ড হ্যাশ করা
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    
    // নতুন ইউজার অবজেক্ট তৈরি এবং সেভ
    const newUser = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
    
    const savedUser = await this.userRepository.save(newUser);
    
    // রেসপন্স থেকে পাসওয়ার্ড বাদ দিয়ে পাঠানো (Security)
    const { password, ...result } = savedUser;
    return result;
  }

  // ইমেইল দিয়ে ইউজার খোঁজা (এটি AuthService এর জন্য দরকারি)
  async findOneByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOneBy({ email });
  }
}