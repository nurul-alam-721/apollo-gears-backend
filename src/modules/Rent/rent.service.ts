import httpStatus from 'http-status';
import { prisma } from '../../lib/prisma';
import AppError from '../../errors/AppError';
import { Prisma, UserRole } from '../../../generated/prisma';

const createRentIntoDB = async (user: any, payload: any) => {
  const car = await prisma.car.findUnique({
    where: {
      id: payload.carId,
      isDeleted: false,
    },
  });

  if (!car) {
    throw new AppError(httpStatus.NOT_FOUND, 'Car not found!');
  }

  const result = await prisma.rent.create({
    data: {
      ...payload,
      userId: user.id,
    },
  });

  return result;
};

const getAllRentsFromDB = async (user: any, query: any) => {
  const { status, page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const andCondition: Prisma.RentWhereInput[] = [{ isDeleted: false }];

  if (user.role === UserRole.USER) {
    andCondition.push({ userId: user.id });
  } else if (user.role === UserRole.DRIVER) {
    // Drivers generally need to see pending rents to bid
    andCondition.push({ status: 'PENDING' });
  }

  if (status) {
    andCondition.push({ status });
  }

  const whereConditions: Prisma.RentWhereInput = { AND: andCondition };

  const result = await prisma.rent.findMany({
    where: whereConditions,
    skip,
    take,
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      car: true, // Useful to see car details in rent list
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const total = await prisma.rent.count({ where: whereConditions });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
    },
    data: result,
  };
};

const getSingleRentFromDB = async (user: any, id: string) => {
  const result = await prisma.rent.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      car: true,
      user: true,
    },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent not found!');
  }

  // Check ownership unless Admin or Driver (if Driver is allowed to see details of pending)
  if (user.role === UserRole.USER && result.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  return result;
};

const updateRentStatusIntoDB = async (user: any, id: string, payload: any) => {
  const isRentExist = await prisma.rent.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!isRentExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent not found!');
  }

  // Only owner or Admin can update status
  if (user.role !== UserRole.ADMIN && isRentExist.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  const result = await prisma.rent.update({
    where: {
      id,
    },
    data: {
      status: payload.status,
    },
  });

  return result;
};

const deleteRentFromDB = async (user: any, id: string) => {
  const isRentExist = await prisma.rent.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!isRentExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent not found!');
  }

  // Only owner or Admin can delete
  if (user.role !== UserRole.ADMIN && isRentExist.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  const result = await prisma.rent.update({
    where: {
      id,
    },
    data: {
      isDeleted: true,
    },
  });

  return result;
};

export const RentService = {
  createRentIntoDB,
  getAllRentsFromDB,
  getSingleRentFromDB,
  updateRentStatusIntoDB,
  deleteRentFromDB,
};
