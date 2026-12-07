import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,}
    )
  )

  const config = new DocumentBuilder()
    .setTitle('PayLink API')
    .setDescription('Bill payment and wallet platform for Egypt')
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  for (const [path, methods] of Object.entries(document.paths)) {
    const tag = path.split('/')[1];
    for (const operation of Object.values(methods)) {
      if (operation && typeof operation === 'object' && 'responses' in operation) {
        operation.tags = [tag];
      }
    }
  }
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});