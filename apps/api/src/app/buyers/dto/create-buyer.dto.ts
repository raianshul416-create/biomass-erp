import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateBuyerTermsDto {
  @IsNumber()
  @Min(0)
  baseRate: number;

  @IsOptional()
  @IsInt()
  baseGcv?: number;

  @IsOptional()
  @IsNumber()
  finesAllowedPercent?: number;

  @IsOptional()
  @IsInt()
  paymentPercent?: number;

  @IsOptional()
  @IsInt()
  balanceDays?: number;

  @IsOptional()
  @IsNumber()
  gstPercent?: number;
}

export class CreateBuyerDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  gstin?: string;

  @IsString()
  state: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  contact?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateBuyerTermsDto)
  terms?: CreateBuyerTermsDto;
}