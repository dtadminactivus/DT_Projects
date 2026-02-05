import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { UsersRepository, PersonsRepository, VendorsRepository } from './users.repository';


@Module({
  imports: [PrismaModule],
  providers: [UsersService, UsersRepository, PersonsRepository, VendorsRepository],
  controllers: [UsersController],
  exports: [UsersService, UsersRepository, PersonsRepository, VendorsRepository],
})
export class UsersModule {}
