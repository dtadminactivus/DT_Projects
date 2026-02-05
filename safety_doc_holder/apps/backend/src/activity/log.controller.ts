import { Controller, Post, Body, Get, Param, Req } from '@nestjs/common';
import { LogsService } from './log.service';
import { LogAction } from './log.schema';
import { Types } from 'mongoose';

@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Post()
  async addLog(
    @Body() logData: { action: LogAction; docId?: Types.ObjectId },
    @Req() req,
  ) {
    const data = {
      userId: new Types.ObjectId(req.user.id),
      action: logData.action,
      docId: new Types.ObjectId(logData.docId) ?? null,
    };
    return this.logsService.createLog(data);
  }

  @Get('user/:userId')
  async getUserLogs(@Param('userId') userId: string, @Req() req) {
    return this.logsService.getUserLogs(userId, req);
  }

  @Get('document/:docId')
  async getDocumentLogs(@Param('docId') docId: string, @Req() req) {
    return this.logsService.getDocumentLogs(docId, req);
  }
}
