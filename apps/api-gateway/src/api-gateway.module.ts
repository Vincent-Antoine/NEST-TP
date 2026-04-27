import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';

const protoPath = join(process.cwd(), 'libs/common/proto/courses.proto');

const coursesGrpcUrl = process.env.COURSES_GRPC_URL ?? '127.0.0.1:3002';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'COURSES_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'courses',
          protoPath,
          url: coursesGrpcUrl,
        },
      },
    ]),
  ],
  controllers: [ApiGatewayController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
