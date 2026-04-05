import { Router } from 'express';
import { RentController } from './rent.controller';
import { RentValidation } from './rent.validation';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '../../../generated/prisma';

const router = Router();

router.post(
  '/',
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(RentValidation.createRentValidationSchema),
  RentController.createRent,
);

router.get(
  '/',
  auth(UserRole.USER, UserRole.ADMIN, UserRole.DRIVER),
  RentController.getAllRents,
);

router.get(
  '/:id',
  auth(UserRole.USER, UserRole.ADMIN, UserRole.DRIVER),
  RentController.getSingleRent,
);

router.patch(
  '/:id',
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(RentValidation.updateRentStatusValidationSchema),
  RentController.updateRentStatus,
);

router.delete(
  '/:id',
  auth(UserRole.USER, UserRole.ADMIN),
  RentController.deleteRent,
);

export const RentRoutes = router;
