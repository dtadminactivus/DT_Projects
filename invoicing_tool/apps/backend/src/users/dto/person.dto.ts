import { IsString, IsNotEmpty } from 'class-validator';
import { PersonType } from '@prisma/client';

export class CreatePersonDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  address: string;
  
  type: PersonType;
}


export class CreateVendorDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  gst_no: string;

  @IsString()
  @IsNotEmpty()
  pan_no: string;

  @IsString()
  @IsNotEmpty()
  primary_email: string;

  primary_contact?: string;

  secondary_email?: string;

  secondary_contact?: string;
}