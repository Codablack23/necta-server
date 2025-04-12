/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { useValidationException } from './middleware/validation.middleware';
import { setupSwagger } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      whitelist: true,
      exceptionFactory: useValidationException,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.setGlobalPrefix("api")
  app.enableVersioning({
    defaultVersion:"1",
    type: VersioningType.URI
  })

  setupSwagger(app);
  await app.listen(3000);
}
bootstrap();
