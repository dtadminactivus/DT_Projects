import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../common/base.repository';
import { LogDocument, Log } from './log.schema';

@Injectable()
export class LogsRepository extends BaseRepository<LogDocument> {
  constructor(@InjectModel(Log.name) private readonly logModel: Model<LogDocument>) {
    super(logModel);
  }
}
