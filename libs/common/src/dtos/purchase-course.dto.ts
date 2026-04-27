import { IsNumber, IsString } from 'class-validator';

export class PurchaseCourseDto {
  @IsString()
  courseId: string;

  @IsString()
  userId: string;

  @IsNumber()
  amount: number;
}
