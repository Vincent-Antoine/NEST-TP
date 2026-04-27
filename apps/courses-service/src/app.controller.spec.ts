import { Test, TestingModule } from '@nestjs/testing';
import type { PurchaseCourseGrpcRequest } from '@app/common';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('purchaseCourse', () => {
    it('should return acknowledgement for a gRPC purchase', () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();
      const req: PurchaseCourseGrpcRequest = {
        courseId: 'c1',
        userId: 'u1',
        amount: 29,
      };

      const result = appController.purchaseCourse(req);

      expect(result.message).toContain('microservice courses');
      expect(result.data).toEqual(req);
      expect(logSpy).toHaveBeenCalled();
      logSpy.mockRestore();
    });
  });
});
