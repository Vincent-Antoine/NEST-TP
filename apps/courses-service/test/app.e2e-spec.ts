import { join } from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { INestMicroservice } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Transport } from '@nestjs/microservices';
import { CoursesServiceModule } from './../src/app.module';

const TEST_GRPC_PORT = 30102;

describe('CoursesService (e2e, gRPC)', () => {
  let app: INestMicroservice;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [CoursesServiceModule],
    }).compile();

    app = moduleFixture.createNestMicroservice({
      transport: Transport.GRPC,
      options: {
        package: 'courses',
        protoPath: join(process.cwd(), 'libs/common/proto/courses.proto'),
        url: `127.0.0.1:${TEST_GRPC_PORT}`,
      },
    });

    await app.listen();
  }, 30_000);

  afterAll(async () => {
    await app.close();
  });

  it('Courses.PurchaseCourse should log and return acknowledgement', async () => {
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
      `127.0.0.1:${TEST_GRPC_PORT}`,
      grpc.credentials.createInsecure(),
    ) as unknown as {
      purchaseCourse: (
        request: object,
        callback: (err: grpc.ServiceError | null, res?: unknown) => void,
      ) => grpc.ClientUnaryCall;
      close: () => void;
    };

    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    const body = { courseId: 'e2e-course', userId: 'e2e-user', amount: 19.99 };

    try {
      const response = await new Promise<unknown>((resolve, reject) => {
        client.purchaseCourse(body, (err, res) => {
          if (err) {
            reject(err);
          } else {
            resolve(res);
          }
        });
      });

      expect(response).toMatchObject({
        message: expect.stringContaining('microservice courses') as string,
        data: body,
      });
      expect(logSpy).toHaveBeenCalled();
    } finally {
      logSpy.mockRestore();
      client.close();
    }
  }, 30_000);
});
