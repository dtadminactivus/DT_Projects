import { Module } from '@nestjs/common';
import { InvoicesService } from './invoice.service';
import { InvoicesController } from './invoice.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { InvoicePdfService } from 'src/common/pdf/pdf-generation.service';
import { InvoicesRepository, InventoryRepository  } from './invoice.repository';
import { MailModule } from 'src/common/mail/mail.module';

@Module({
  imports: [PrismaModule, MailModule],
  providers: [InvoicesService, InvoicesRepository, InventoryRepository, InvoicePdfService],
  controllers: [InvoicesController],
  exports: [InvoicesService, InvoicesRepository, InventoryRepository],
})
export class InvoicesModule {}
