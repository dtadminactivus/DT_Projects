import { Injectable } from '@nestjs/common';
import { LogsRepository } from './log.repository';
import { LogAction } from './log.schema';
import { Types } from 'mongoose';
import { UsersRepository } from 'src/users/user.repository';

@Injectable()
export class LogsService {
  constructor(
    private readonly logsRepository: LogsRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  /**
   * Creates a new log entry
   * @param logData The log data to create
   * @returns The created log document
   */
  async createLog(logData: {
    userId: Types.ObjectId;
    action: LogAction;
    docId?: Types.ObjectId | null;
  }) {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const existingLog = await this.logsRepository.findOne({
      userId: logData.userId,
      action: logData.action,
      docId: logData.docId ?? null,
      createdAt: { $gte: oneMinuteAgo },
    });
    if (existingLog) {
      return null;
    }
    
    const user = await this.usersRepository.findById(String(logData.userId));
    if (!user) {
      throw new Error(`User with ID ${logData.userId} not found`);
    }

    const userForLog = {
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
    };

    const formattedLogData = {
      ...logData,
      user: userForLog,
    };
    return this.logsRepository.create(formattedLogData);
  }

  async getUserLogs(userId, pagination) {
    const whereCondition = { userId: new Types.ObjectId(userId), docId: undefined };
    const updatedPagination = {
    ...pagination,
    sortBy: pagination.sortBy || 'createdAt',
    sortOrder: pagination.sortOrder || 'desc',
  };
    return await this.logsRepository.findWithPagination(updatedPagination, whereCondition);
  }

  async getDocumentLogs(docId, pagination) {
    const whereCondition = { docId: new Types.ObjectId(docId) };
    const updatedPagination = {
    ...pagination,
    sortBy: pagination.sortBy || 'createdAt',
    sortOrder: pagination.sortOrder || 'desc',
  };
    return await this.logsRepository.findWithPagination(updatedPagination, whereCondition);
  }
}
