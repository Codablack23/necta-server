/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { useValidationException } from './middleware/validation.middleware';
import { setupSwagger } from './swagger';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as bodyParser from 'body-parser';
import { corsOptions } from './config/config.cors';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    cors: corsOptions,
  });

  app.setBaseViewsDir(join(__dirname, '../..', 'views'));
  app.setViewEngine('ejs'); // or 'ejs', 'pug'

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

  app.setGlobalPrefix('api');
  app.enableVersioning({
    defaultVersion: '1',
    type: VersioningType.URI,
  });

  // trust proxy headers (needed for req.protocol)
  app.set('trust proxy', 1); // or true if multiple proxies
  app.use(
    '/api/v1/payments/webhooks/transfers',
    bodyParser.raw({
      type: 'application/json',
      verify: (req: any, res, buf) => {
        req.rawBody = buf;
      },
    }),
  );

  setupSwagger(app);
  await app.listen(3000);
}
bootstrap();
