import { z } from 'zod';

const createCarValidationSchema = z.object({
  body: z.object({
    name: z.string({
      message: 'Name is required',
    }),
    brand: z.string({
      message: 'Brand is required',
    }),
    model: z.string({
      message: 'Model is required',
    }),
    image: z.string().optional(),
    rating: z.number().min(0).max(5).default(0),
    fuelType: z.enum(['OCTANE', 'HYBRID', 'ELECTRIC', 'DIESEL', 'PETROL']),
    passengerCapacity: z.number({
      message: 'Passenger capacity is required',
    }),
    color: z.string({
      message: 'Color is required',
    }),
    condition: z.enum(['NEW', 'USED']),
  }),
});

const updateCarValidationSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    brand: z.string().optional(),
    model: z.string().optional(),
    image: z.string().optional(),
    rating: z.number().min(0).max(5).optional(),
    fuelType: z.enum(['OCTANE', 'HYBRID', 'ELECTRIC', 'DIESEL', 'PETROL']).optional(),
    passengerCapacity: z.number().optional(),
    color: z.string().optional(),
    condition: z.enum(['NEW', 'USED']).optional(),
    isDeleted: z.boolean().optional(),
  }),
});

export const CarValidation = {
  createCarValidationSchema,
  updateCarValidationSchema,
};
