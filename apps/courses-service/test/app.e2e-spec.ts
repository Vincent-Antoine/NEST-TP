import { INestMicroservice } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { PurchaseCourseDto } from '@app/common';
import { CoursesServiceModule } from './../src/app.module';

const TEST_TCP_PORT = 30102;

describe('CoursesService (e2e)', () => {
  let app: INestMicroservice;
  let client: ReturnType<typeof ClientProxyFactory.create>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [CoursesServiceModule],
    }).compile();

    app = moduleFixture.createNestMicroservice({
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: TEST_TCP_PORT,
      },
    });

    await app.listen();

    client = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: TEST_TCP_PORT,
      },
    });

    await client.connect();
  }, 15_000);

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  it('should handle course_purchased event over TCP', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    const payload: PurchaseCourseDto = {
      courseId: 'e2e-course',
      userId: 'e2e-user',
      amount: 19.99,
    };

    client.emit('course_purchased', payload).subscribe();

    await new Promise((r) => setTimeout(r, 100));

    expect(logSpy).toHaveBeenCalled();
    logSpy.mockRestore();
  }, 15_000);
});
