import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ApiGatewayModule } from './api-gateway.module';

async function bootstrap() {
  const protoPath = join(process.cwd(), 'libs/common/proto/courses.proto');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ApiGatewayModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'courses',
        protoPath,
        url: `0.0.0.0:${process.env.API_GATEWAY_GRPC_PORT ?? '3000'}`,
      },
    },
  );

  await app.listen();
  console.log(
    `API Gateway gRPC listening on ${process.env.API_GATEWAY_GRPC_PORT ?? '3000'}...`,
  );
}
void bootstrap();
