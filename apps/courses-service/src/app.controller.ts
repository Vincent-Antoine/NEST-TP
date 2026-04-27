import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import type {
  PurchaseCourseGrpcRequest,
  PurchaseCourseGrpcResponse,
} from '@app/common';

@Controller()
export class AppController {
  @GrpcMethod('Courses', 'PurchaseCourse')
  purchaseCourse(
    request: PurchaseCourseGrpcRequest,
  ): PurchaseCourseGrpcResponse {
    console.log('--- MICROSERVICE COURSES ---');
    console.log("Réception d'un nouvel achat :", request);

    return {
      message: 'Achat traité par le microservice courses',
      data: request,
    };
  }
}
