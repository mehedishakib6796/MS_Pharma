import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('medicines')
export class Medicine {
  @PrimaryGeneratedColumn()
  id!: number; // 👈 অবশ্যই '!' চিহ্নটি দিন

  @Column()
  name!: string;

  @Column()
  group!: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price!: number;

  @Column('int', { default: 0 })
  stock!: number;
}