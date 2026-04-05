import { Router } from 'express';
import { CarController } from './car.controller';
import { CarValidation } from './car.validation';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '../../../generated/prisma';

const router = Router();

router.post(
  '/',
  auth(UserRole.ADMIN),
  validateRequest(CarValidation.createCarValidationSchema),
  CarController.createCar,
);

router.get('/', CarController.getAllCars);

router.get('/:id', CarController.getSingleCar);

router.patch(
  '/:id',
  auth(UserRole.ADMIN),
  validateRequest(CarValidation.updateCarValidationSchema),
  CarController.updateCar,
);

router.delete('/:id', auth(UserRole.ADMIN), CarController.deleteCar);

export const CarRoutes = router;
