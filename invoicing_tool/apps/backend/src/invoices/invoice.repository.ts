import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { PrismaService } from '../../prisma/prisma.service';
import { Invoice, InvoiceStatus, Prisma } from '@prisma/client';


@Injectable()
export class InvoicesRepository extends BaseRepository {
  constructor(public readonly prisma: PrismaService) {
    super(prisma, 'Invoice');
  }
}

@Injectable()
export class InventoryRepository extends BaseRepository {
  constructor(public readonly prisma: PrismaService) {
    super(prisma, 'Product');
  }
}