import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateMedicineDto {
  @IsString()
  @IsNotEmpty()
  name!: string; // 👈 '!' চিহ্নটি টাইপস্ক্রিপ্ট এরর দূর করবে

  @IsString()
  @IsNotEmpty()
  group!: string;

  @IsNumber()
  @IsNotEmpty()
  price!: number;

  @IsNumber()
  @IsNotEmpty()
  stock!: number;
}