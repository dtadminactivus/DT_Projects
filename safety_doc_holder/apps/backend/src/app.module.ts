import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/user.module';
import { DocumentsModule } from './documents/document.module';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { LogsModule } from './activity/log.module';
import { PaginationInterceptor } from './common/pagination/pagination.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.DATABASE_URL || '', {
      maxPoolSize: parseInt(process.env.MONGO_POOL_SIZE || '10', 10),
      minPoolSize: parseInt(process.env.MONGO_POOL_SIZE || '5', 10),
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }),
    AuthModule,
    UsersModule,
    DocumentsModule,
    LogsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: PaginationInterceptor,
    },
  ],
  controllers: [AppController],
})
export class AppModule {}
