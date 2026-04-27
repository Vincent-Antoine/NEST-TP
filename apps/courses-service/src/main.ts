import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { CoursesServiceModule } from './app.module';

async function bootstrap() {
  const protoPath = join(process.cwd(), 'libs/common/proto/courses.proto');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CoursesServiceModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'courses',
        protoPath,
        url: `0.0.0.0:${process.env.COURSES_GRPC_PORT ?? '3002'}`,
      },
    },
  );

  await app.listen();
  console.log(
    `Courses Microservice gRPC listening on ${process.env.COURSES_GRPC_PORT ?? '3002'}...`,
  );
}
void bootstrap();
