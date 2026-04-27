import { Test, TestingModule } from '@nestjs/testing';
import { firstValueFrom, of } from 'rxjs';
import type { PurchaseCourseGrpcRequest } from '@app/common';
import { ApiGatewayController } from './api-gateway.controller';

describe('ApiGatewayController', () => {
  let controller: ApiGatewayController;
  const purchaseCourseMock = jest.fn();

  beforeEach(async () => {
    purchaseCourseMock.mockReset();
    purchaseCourseMock.mockImplementation((req: PurchaseCourseGrpcRequest) =>
      of({
        message: 'downstream-ok',
        data: req,
      }),
    );

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApiGatewayController],
      providers: [
        {
          provide: 'COURSES_PACKAGE',
          useValue: {
            getService: () => ({
              purchaseCourse: purchaseCourseMock,
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<ApiGatewayController>(ApiGatewayController);
    controller.onModuleInit();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('purchaseCourse', () => {
    it('should relay PurchaseCourse to the courses gRPC client', async () => {
      const req: PurchaseCourseGrpcRequest = {
        courseId: 'course-1',
        userId: 'user-1',
        amount: 49.99,
      };

      const result = await firstValueFrom(controller.purchaseCourse(req));

      expect(purchaseCourseMock).toHaveBeenCalledWith(req);
      expect(result).toEqual({
        message: 'downstream-ok',
        data: req,
      });
    });
  });
});
