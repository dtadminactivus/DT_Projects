import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/base.repository';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma, 'User');
  }
}

@Injectable()
export class PersonsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma, 'Person');
  }
}

@Injectable()
export class VendorsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma, 'Vendor');
  }
}