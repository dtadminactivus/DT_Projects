import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './user.repository';
import { ObjectId } from 'mongodb';
import { pick } from 'lodash';
import { LogsService } from 'src/activity/log.service';
import { Types } from 'mongoose';
import { LogAction } from 'src/activity/log.schema';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository, private readonly logsService: LogsService) {}

  async getAllUsers(req: any) {
    const where: any = {
      ...(req.pagination.search
        ? {
            $or: [{ email: { $regex: req.pagination.search, $options: 'i' } }],
          }
        : {}),
    };

    return this.usersRepository.findWithPagination(req.pagination, where, {
      _id: true,
      email: true,
      first_name: true,
      last_name: true,
      isVerified: true,
      created_at: true,
      updatedAt: true,
      role: true,
      is_active: true,
      last_login: true,
    });
  }

  async getUserById(id: string) {
    const user = await this.usersRepository.findOne({ _id: new ObjectId(id) });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return user;
  }

  async updateUser(userId: string, data: any) {
    const updateData: any = await this.usersRepository.cleanObject(data);

    const validData = {
      ...pick(updateData, [
        'first_name',
        'last_name',
        'isVerified',
        'is_active',
      ]),
      updated_at: new Date(),
    };

    const updatedUser = await this.usersRepository.update(
      { _id: new ObjectId(userId) },
      { $set: validData },
    );

    if (!updatedUser) {
      throw new NotFoundException(`User not found`);
    }
    await this.logsService.createLog({
      userId: new Types.ObjectId(updatedUser._id as string),
      action: LogAction.UPDATED,
    });
    return updatedUser;
  }
}
