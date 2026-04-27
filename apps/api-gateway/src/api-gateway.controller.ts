import { Controller, Inject, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { GrpcMethod } from '@nestjs/microservices';
import type {
  PurchaseCourseGrpcRequest,
  PurchaseCourseGrpcResponse,
} from '@app/common';
import { Observable } from 'rxjs';

interface CoursesGrpcClient {
  purchaseCourse(
    request: PurchaseCourseGrpcRequest,
  ): Observable<PurchaseCourseGrpcResponse>;
}

@Controller()
export class ApiGatewayController implements OnModuleInit {
  private coursesClient!: CoursesGrpcClient;

  constructor(@Inject('COURSES_PACKAGE') private readonly client: ClientGrpc) {}

  onModuleInit(): void {
    this.coursesClient = this.client.getService<CoursesGrpcClient>('Courses');
  }

  /** Point d’entrée gRPC : relaie vers le microservice courses. */
  @GrpcMethod('Courses', 'PurchaseCourse')
  purchaseCourse(
    request: PurchaseCourseGrpcRequest,
  ): Observable<PurchaseCourseGrpcResponse> {
    return this.coursesClient.purchaseCourse(request);
  }
}
