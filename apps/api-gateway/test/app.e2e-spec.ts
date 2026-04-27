import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Server } from 'net';
import type { Response } from 'supertest';
import request from 'supertest';
import { of } from 'rxjs';
import type { PurchaseCourseDto } from '@app/common';
import { ApiGatewayModule } from './../src/api-gateway.module';

type PurchaseAckBody = {
  message: string;
  data: PurchaseCourseDto;
};

describe('ApiGateway (e2e)', () => {
  let app: INestApplication;
  const emitMock = jest.fn().mockReturnValue(of(undefined));

  beforeEach(async () => {
    emitMock.mockClear();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ApiGatewayModule],
    })
      .overrideProvider('COURSES_SERVICE')
      .useValue({ emit: emitMock })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /purchases should validate body, emit course_purchased and return acknowledgement', () => {
    const body = { courseId: 'c1', userId: 'u1', amount: 49.99 };

    return request(app.getHttpServer() as Server)
      .post('/purchases')
      .send(body)
      .expect(201)
      .expect((res: Response) => {
        const payload = res.body as PurchaseAckBody;
        expect(payload.message).toBe('Achat envoyé au microservice');
        expect(payload.data).toEqual(body);
      })
      .then(() => {
        expect(emitMock).toHaveBeenCalledWith('course_purchased', body);
      });
  });
});
