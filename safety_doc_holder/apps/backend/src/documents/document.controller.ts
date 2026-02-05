import { Controller, Post, Get, Patch, Body, Param, Req } from '@nestjs/common';
import { DocumentsService } from './document.service';
import { DocumentFile } from './document.schema';


@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  async getAllDocs(@Req() req) {
    return this.documentsService.getAllDocs(req);
  }

  @Post()
  async uploadDocument(@Body() documentData: Partial<DocumentFile>, @Req() req) {
    return this.documentsService.uploadDocument(documentData, req);
  }

  @Get(':docId')
  async getDocument(@Param('docId') docId: string, @Req() req) {
    return this.documentsService.getDocument(docId, req);
  }

  @Patch(':docId')
  async updateDocumentPermissions(
    @Param('docId') docId: string,
    @Body() updateData: Partial<DocumentFile>,
    @Req() req
  ) {
    return this.documentsService.updateDocumentPermissions(docId, updateData, req);
  }
}
