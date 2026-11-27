import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

class OrderItemDto {
  @IsNumber()
  @IsNotEmpty()
  medicineId!: number;

  @IsNumber()
  @IsNotEmpty()
  quantity!: number;
}

export class CreateOrderDto {
  @IsArray()
  @IsNotEmpty()
  items!: OrderItemDto[];

  @IsNumber()
  @IsNotEmpty()
  totalAmount!: number;

  @IsString()
  @IsNotEmpty()
  status!: string;

  @IsString()
  @IsNotEmpty()
  paymentMethod!: string;
}