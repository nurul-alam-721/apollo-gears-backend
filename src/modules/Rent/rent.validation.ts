import { z } from 'zod';

const createRentValidationSchema = z.object({
  body: z.object({
    carId: z.string({
      message: 'Car ID is required',
    }),
    startingPoint: z.string({
      message: 'Starting point is required',
    }),
    destination: z.string({
      message: 'Destination is required',
    }),
  }),
});

const updateRentStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'ONGOING', 'COMPLETED'], {
      message: 'Invalid status',
    }),
  }),
});

export const RentValidation = {
  createRentValidationSchema,
  updateRentStatusValidationSchema,
};
