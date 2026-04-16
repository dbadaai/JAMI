import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
// Platform Stability Heartbeat: Version 1.0.3


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:3000'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-person-id', 'x-company-id', 'Cookie'],
    credentials: true,
  });

  // Global Request Logger for Debugging
  app.use((req, res, next) => {
    console.log(`[REQ] ${req.method} ${req.url} | Tenant: ${req.headers['x-tenant-id']} | Cookie: ${!!req.headers.cookie}`);
    next();
  });

  // Set global prefix
  app.setGlobalPrefix('api');

  // Enable URI versioning
  app.enableVersioning();

  // Enable global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('JAMI Platform API')
    .setDescription('Unified Modular Enterprise Ecosystem API')
    .setVersion('1.0')
    .addTag('JAMI')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
