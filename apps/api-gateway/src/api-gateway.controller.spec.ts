import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import { PurchaseCourseDto } from '@app/common';
import { ApiGatewayController } from './api-gateway.controller';

describe('ApiGatewayController', () => {
  let controller: ApiGatewayController;
  const emitMock = jest.fn().mockReturnValue(of(undefined));

  beforeEach(async () => {
    emitMock.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApiGatewayController],
      providers: [
        {
          provide: 'COURSES_SERVICE',
          useValue: { emit: emitMock },
        },
      ],
    }).compile();

    controller = module.get<ApiGatewayController>(ApiGatewayController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('purchaseCourse', () => {
    it('should emit course_purchased and return acknowledgement', () => {
      const dto: PurchaseCourseDto = {
        courseId: 'course-1',
        userId: 'user-1',
        amount: 49.99,
      };

      const result = controller.purchaseCourse(dto);

      expect(emitMock).toHaveBeenCalledWith('course_purchased', dto);
      expect(result).toEqual({
        message: 'Achat envoyé au microservice',
        data: dto,
      });
    });
  });
});
