import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors();
  const { useGlobalGuards } = app;
  useGlobalGuards(app.get(JwtAuthGuard));
  
  await app.listen(process.env.PORT ?? 8000);
}
bootstrap();
