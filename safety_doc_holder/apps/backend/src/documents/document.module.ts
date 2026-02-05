import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DocumentsService } from './document.service';
import { DocumentsController } from './document.controller';
import { DocumentsRepository } from './document.repository';
import { DocumentFileSchema, DocumentSchema } from './document.schema';
import { LogsModule } from 'src/activity/log.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'DocumentFileSchema', schema: DocumentSchema }]), forwardRef(() => LogsModule)],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentsRepository],
  exports: [DocumentsService, DocumentsRepository],
})
export class DocumentsModule {}
