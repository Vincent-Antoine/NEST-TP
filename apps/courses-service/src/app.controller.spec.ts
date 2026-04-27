import { Test, TestingModule } from '@nestjs/testing';
import { PurchaseCourseDto } from '@app/common';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('handleCoursePurchased', () => {
    it('should log the purchase payload when course_purchased is received', () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();
      const dto: PurchaseCourseDto = {
        courseId: 'c1',
        userId: 'u1',
        amount: 29,
      };

      appController.handleCoursePurchased(dto);

      expect(logSpy).toHaveBeenCalled();
      logSpy.mockRestore();
    });
  });
});
