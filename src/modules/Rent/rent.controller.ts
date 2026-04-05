import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { RentService } from './rent.service';

const createRent = catchAsync(async (req: Request, res: Response) => {
  const result = await RentService.createRentIntoDB(req.user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Rent request created successfully',
    data: result,
  });
});

const getAllRents = catchAsync(async (req: Request, res: Response) => {
  const result = await RentService.getAllRentsFromDB(req.user, req.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rents retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleRent = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RentService.getSingleRentFromDB(req.user, id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rent retrieved successfully',
    data: result,
  });
});

const updateRentStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RentService.updateRentStatusIntoDB(
    req.user,
    id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rent status updated successfully',
    data: result,
  });
});

const deleteRent = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RentService.deleteRentFromDB(req.user, id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rent deleted successfully',
    data: result,
  });
});

export const RentController = {
  createRent,
  getAllRents,
  getSingleRent,
  updateRentStatus,
  deleteRent,
};
