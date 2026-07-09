import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('jsonb', { default: [] })
  items!: any[];

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount!: number;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ default: 'Cash' })
  paymentMethod!: string;

  // কাস্টমার/ইউজার রিলেশন
  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'SET NULL', nullable: true })
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;
}