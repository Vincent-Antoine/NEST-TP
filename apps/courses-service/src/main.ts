import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { CoursesServiceModule } from './app.module';

async function bootstrap() {
  // Pourquoi "createMicroservice" ? Parce qu'il ne doit plus répondre au navigateur,
  // mais uniquement aux ordres de la Gateway.
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CoursesServiceModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 3002,
      },
    },
  );

  await app.listen();
  console.log('Courses Microservice is listening...');
}
void bootstrap();
