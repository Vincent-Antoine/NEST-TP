import { join } from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { Test, TestingModule } from '@nestjs/testing';
import { INestMicroservice } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import { of } from 'rxjs';
import { ApiGatewayModule } from './../src/api-gateway.module';

const GATEWAY_TEST_GRPC_PORT = 30100;

function loadCoursesClient(address: string): {
  purchaseCourse: (
    request: object,
    callback: (err: grpc.ServiceError | null, res?: unknown) => void,
  ) => grpc.ClientUnaryCall;
  close: () => void;
} {
  const protoPath = join(process.cwd(), 'libs/common/proto/courses.proto');
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(packageDefinition) as Record<
    string,
    grpc.GrpcObject | grpc.ServiceClientConstructor
  >;
  const coursesPkg = loaded.courses as grpc.GrpcObject;
  const CoursesCtor = coursesPkg.Courses as grpc.ServiceClientConstructor;
  const client = new CoursesCtor(
    address,
    grpc.credentials.createInsecure(),
  ) as unknown as {
    purchaseCourse: (
      request: object,
      callback: (err: grpc.ServiceError | null, res?: unknown) => void,
    ) => grpc.ClientUnaryCall;
    close: () => void;
  };
  return client;
}

describe('ApiGateway (e2e, gRPC)', () => {
  let app: INestMicroservice;
  const purchaseCourseMock = jest.fn();

  beforeEach(async () => {
    purchaseCourseMock.mockReset();
    purchaseCourseMock.mockImplementation((req: object) =>
      of({
        message: 'stub-courses',
        data: req,
      }),
    );

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ApiGatewayModule],
    })
      .overrideProvider('COURSES_PACKAGE')
      .useValue({
        getService: () => ({
          purchaseCourse: purchaseCourseMock,
        }),
      })
      .compile();

    app = moduleFixture.createNestMicroservice({
      transport: Transport.GRPC,
      options: {
        package: 'courses',
        protoPath: join(process.cwd(), 'libs/common/proto/courses.proto'),
        url: `127.0.0.1:${GATEWAY_TEST_GRPC_PORT}`,
      },
    });

    await app.listen();
  }, 30_000);

  afterEach(async () => {
    await app.close();
  });

  it('Courses.PurchaseCourse should delegate to downstream client', async () => {
    const grpcClient = loadCoursesClient(`127.0.0.1:${GATEWAY_TEST_GRPC_PORT}`);

    const body = { courseId: 'c1', userId: 'u1', amount: 49.99 };

    try {
      const response = await new Promise((resolve, reject) => {
        grpcClient.purchaseCourse(body, (err, res) => {
          if (err) {
            reject(err);
          } else {
            resolve(res);
          }
        });
      });

      expect(response).toEqual({
        message: 'stub-courses',
        data: body,
      });
      expect(purchaseCourseMock).toHaveBeenCalled();
    } finally {
      grpcClient.close();
    }
  }, 30_000);
});
