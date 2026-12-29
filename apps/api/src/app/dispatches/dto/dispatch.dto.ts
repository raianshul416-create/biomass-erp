import { IsBoolean, IsDateString, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateDispatchDto {
  @IsString()
  buyerId: string;

  @IsString()
  vehicleNo: string;

  @IsDateString()
  dispatchDate: string;

  @IsNumber()
  @Min(0)
  dispatchWeight: number;

  @IsOptional()
  @IsString()
  invoiceNo?: string;

  @IsOptional()
  @IsBoolean()
  isInterState?: boolean;
}

export class SettleDispatchDto {
  @IsDateString()
  unloadingDate: string;

  @IsNumber()
  @Min(0)
  unloadingWeight: number;

  @IsInt()
  actualGcv: number;

  @IsNumber()
  @Min(0)
  actualFinesPercent: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amountReceived?: number;
}