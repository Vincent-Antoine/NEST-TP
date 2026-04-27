import { Body, Controller, Post, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices'; // <--- Import
import { PurchaseCourseDto } from '@app/common';

@Controller('purchases')
export class ApiGatewayController {
  constructor(
    @Inject('COURSES_SERVICE') private readonly coursesClient: ClientProxy, // On injecte le pont
  ) {}

  @Post()
  purchaseCourse(@Body() data: PurchaseCourseDto) {
    // Pourquoi "emit" ? Parce qu'on envoie un événement.
    // On dit au microservice : "Hé, un achat a eu lieu !"
    this.coursesClient.emit('course_purchased', data);

    return { message: 'Achat envoyé au microservice', data };
  }
}
