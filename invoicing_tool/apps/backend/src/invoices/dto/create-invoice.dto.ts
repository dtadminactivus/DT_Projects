import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsUUID, ValidateNested, IsArray, Min, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceItemDto {
  product_id: string;

  @IsString()
  product_name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsString()
  unit: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  total: number;
}

export class CreateInvoiceDto {
  @IsString()
  file_name: string;

  @IsUUID()
  client_id: string;

  @IsUUID()
  architect_id: string;

  @IsUUID()
  vendor_id: string;

  @IsNumber()
  total: number;

  @IsNumber()
  sgst_percentage: number;

  @IsNumber()
  cgst_percentage: number;

  @IsNumber()
  igst_percentage: number;

  @IsNumber()
  total_gst_amount: number;

  @IsBoolean()
  is_partial_invoice: boolean;

  @IsString()
  original_invoice_reference?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];
}

export class CreateProductItemDto {
  @IsString()
  product_id: string;

  @IsString()
  product_name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsString()
  unit: string;

  @IsNumber()
  @Min(1)
  original_quantity: number;

  @IsNumber()
  remaining_quantity: number;
}

export class CreateProductDto {
  @IsString()
  file_name: string;

  @IsNumber()
  created_by: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateProductItemDto)
  inventoryEntries: CreateProductItemDto[];
}