import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  HttpStatus,
  HttpCode,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { InvoicesService } from './invoice.service';
import { CreateInvoiceDto, CreateProductDto } from './dto/create-invoice.dto';
import { InvoiceStatus } from '@prisma/client';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly InvoicesService: InvoicesService) {}

  @Get()
  async getInvoices(@Req() req) {
    return this.InvoicesService.getInvoices(req);
  }

  @Get('inventory')
  async getProducts(@Req() req) {
    return this.InvoicesService.getProducts(req);
  }

  @Get('inventory/:id')
  async getProductsById(@Param('id') id: string) {
    return this.InvoicesService.getProductsById(id);
  }

  @Get(':id')
  async getInvoiceById(@Param('id') id: string) {
    return this.InvoicesService.getInvoiceById(id);
  }

  @Patch(':id/approve')
  async approveInvoice(@Param('id') id: string) {
    return this.InvoicesService.approveInvoice(id);
  }

  @Post()
  async createInvoice(@Body() createInvoiceDto: CreateInvoiceDto, @Req() req) {
    return this.InvoicesService.createInvoice(createInvoiceDto, req);
  }

  @Post('inventory')
  async createProduct(@Body() CreateProductDto: CreateProductDto, @Req() req) {
    return this.InvoicesService.createProduct(CreateProductDto, req);
  }
}
