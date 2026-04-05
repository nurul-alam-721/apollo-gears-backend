import httpStatus from 'http-status';
import { prisma } from '../../lib/prisma';
import AppError from '../../errors/AppError';
import { BidStatus, Prisma, UserRole } from '../../../generated/prisma';

const createBidIntoDB = async (user: any, payload: any) => {
  // Only Drivers can bid
  if (user.role !== UserRole.DRIVER) {
    throw new AppError(httpStatus.FORBIDDEN, 'Only drivers can place bids!');
  }

  // Ensure Rent exists, is PENDING, and not deleted
  const rent = await prisma.rent.findUnique({
    where: {
      id: payload.rentId,
      isDeleted: false,
    },
  });

  if (!rent) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent request not found!');
  }

  if (rent.status !== 'PENDING') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Bids can only be placed on pending rent requests!',
    );
  }

  // Check if driver already bid
  const isAlreadyBid = await prisma.bid.findFirst({
    where: {
      rentId: payload.rentId,
      driverId: user.id,
      isDeleted: false,
    },
  });

  if (isAlreadyBid) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'You have already placed a bid on this rent request!',
    );
  }

  const result = await prisma.bid.create({
    data: {
      ...payload,
      driverId: user.id,
    },
  });

  return result;
};

const getAllBidsFromDB = async (user: any, query: any) => {
  const { rentId, status, page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const andCondition: Prisma.BidWhereInput[] = [{ isDeleted: false }];

  if (user.role === UserRole.DRIVER) {
    andCondition.push({ driverId: user.id });
  } else if (user.role === UserRole.USER) {
    // Users see bids for their rents
    andCondition.push({
      rent: {
        userId: user.id,
      },
    });
  }

  if (rentId) {
    andCondition.push({ rentId });
  }

  if (status) {
    andCondition.push({ status });
  }

  const whereConditions: Prisma.BidWhereInput = { AND: andCondition };

  const result = await prisma.bid.findMany({
    where: whereConditions,
    skip,
    take,
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      driver: {
        select: {
          id: true,
          name: true,
          email: true,
          profileImage: true,
          rating: true,
        },
      },
      rent: true,
    },
  });

  const total = await prisma.bid.count({ where: whereConditions });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
    },
    data: result,
  };
};

const getSingleBidFromDB = async (user: any, id: string) => {
  const result = await prisma.bid.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      driver: true,
      rent: true,
    },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Bid not found!');
  }

  // Access check: Admin, the Driver, or the Rent Requester
  const isRequester = result.rent.userId === user.id;
  const isDriver = result.driverId === user.id;

  if (user.role !== UserRole.ADMIN && !isRequester && !isDriver) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  return result;
};

const updateBidStatusIntoDB = async (user: any, id: string, payload: any) => {
  const { status } = payload;

  const bid = await prisma.bid.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      rent: true,
    },
  });

  if (!bid) {
    throw new AppError(httpStatus.NOT_FOUND, 'Bid not found!');
  }

  // Only the Rent Requester or Admin can accept/reject bids
  if (user.role !== UserRole.ADMIN && bid.rent.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  if (bid.status !== BidStatus.PENDING) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Bid is already processed!');
  }

  if (status === BidStatus.ACCEPTED) {
    // Transaction logic: ACCEPT current, REJECT others, Update Rent status
    return await prisma.$transaction(async (tx) => {
      // 1. Accept this bid
      const acceptedBid = await tx.bid.update({
        where: { id },
        data: { status: BidStatus.ACCEPTED },
      });

      // 2. Reject all other pending bids for this rent
      await tx.bid.updateMany({
        where: {
          rentId: bid.rentId,
          id: { not: id },
          status: BidStatus.PENDING,
          isDeleted: false,
        },
        data: { status: BidStatus.REJECTED },
      });

      // 3. Update Rent status to ONGOING
      await tx.rent.update({
        where: { id: bid.rentId },
        data: { status: 'ONGOING' },
      });

      return acceptedBid;
    });
  }

  // Just reject
  const result = await prisma.bid.update({
    where: { id },
    data: { status: BidStatus.REJECTED },
  });

  return result;
};

const deleteBidFromDB = async (user: any, id: string) => {
  const bid = await prisma.bid.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!bid) {
    throw new AppError(httpStatus.NOT_FOUND, 'Bid not found!');
  }

  // Only the Driver can delete (cancel) their bid
  if (user.role !== UserRole.ADMIN && bid.driverId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  // Can only delete pending bids
  if (bid.status !== BidStatus.PENDING) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Cannot delete a bid that has already been processed!',
    );
  }

  const result = await prisma.bid.update({
    where: { id },
    data: { isDeleted: true },
  });

  return result;
};

export const BidService = {
  createBidIntoDB,
  getAllBidsFromDB,
  getSingleBidFromDB,
  updateBidStatusIntoDB,
  deleteBidFromDB,
};
