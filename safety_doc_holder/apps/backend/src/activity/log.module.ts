import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LogSchema, Log } from './log.schema';
import { LogsService } from './log.service';
import { LogsRepository } from './log.repository';
import { UsersModule } from 'src/users/user.module';
import { LogsController } from './log.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: Log.name, schema: LogSchema }]), forwardRef(() => UsersModule)],
  controllers: [LogsController],
  providers: [LogsService, LogsRepository],
  exports: [LogsService],
})
export class LogsModule {}
