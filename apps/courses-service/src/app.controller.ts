import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PurchaseCourseDto } from '@app/common'; // On réutilise encore le DTO partagé !

@Controller()
export class AppController {
  // Pourquoi @EventPattern ? Parce que la Gateway a fait un ".emit()".
  // On écoute exactement le nom de l'événement défini dans la Gateway.
  @EventPattern('course_purchased')
  handleCoursePurchased(@Payload() data: PurchaseCourseDto) {
    console.log('--- MICROSERVICE COURSES ---');
    console.log("Réception d'un nouvel achat :", data);

    // Ici, tu ferais ta logique métier :
    // 1. Vérifier si le cours existe en BDD
    // 2. Créer l'accès pour l'utilisateur
    // 3. Envoyer une notification
  }
}
