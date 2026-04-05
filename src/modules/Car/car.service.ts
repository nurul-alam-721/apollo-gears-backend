import httpStatus from 'http-status';
import { prisma } from '../../lib/prisma';
import AppError from '../../errors/AppError';
import { Prisma } from '../../../generated/prisma';

const createCarIntoDB = async (payload: any) => {
  const result = await prisma.car.create({
    data: payload,
  });
  return result;
};

const getAllCarsFromDB = async (query: any) => {
  const {
    searchTerm,
    brand,
    model,
    fuelType,
    condition,
    sortBy,
    sortOrder,
    page = 1,
    limit = 10,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const andCondition: Prisma.CarWhereInput[] = [{ isDeleted: false }];

  if (searchTerm) {
    andCondition.push({
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { brand: { contains: searchTerm, mode: 'insensitive' } },
        { model: { contains: searchTerm, mode: 'insensitive' } },
      ],
    });
  }

  if (brand) andCondition.push({ brand: { equals: brand, mode: 'insensitive' } });
  if (model) andCondition.push({ model: { equals: model, mode: 'insensitive' } });
  if (fuelType) andCondition.push({ fuelType: { equals: fuelType } });
  if (condition) andCondition.push({ condition: { equals: condition } });

  const whereConditions: Prisma.CarWhereInput = { AND: andCondition };

  const result = await prisma.car.findMany({
    where: whereConditions,
    skip,
    take,
    orderBy: sortBy ? { [sortBy]: sortOrder || 'asc' } : { createdAt: 'desc' },
  });

  const total = await prisma.car.count({ where: whereConditions });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
    },
    data: result,
  };
};

const getSingleCarFromDB = async (id: string) => {
  const result = await prisma.car.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Car not found!');
  }

  return result;
};

const updateCarIntoDB = async (id: string, payload: any) => {
  // Check if car exists and not deleted
  const isCarExist = await prisma.car.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!isCarExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Car not found!');
  }

  const result = await prisma.car.update({
    where: {
      id,
    },
    data: payload,
  });

  return result;
};

const deleteCarFromDB = async (id: string) => {
  // Check if car exists and not deleted
  const isCarExist = await prisma.car.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!isCarExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Car not found!');
  }

  const result = await prisma.car.update({
    where: {
      id,
    },
    data: {
      isDeleted: true,
    },
  });

  return result;
};

export const CarService = {
  createCarIntoDB,
  getAllCarsFromDB,
  getSingleCarFromDB,
  updateCarIntoDB,
  deleteCarFromDB,
};
