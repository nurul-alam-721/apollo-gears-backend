import { Prisma } from '../../generated/prisma';
import { TErrorSources, TGenericErrorResponse } from '../interfaces/error';

const handlePrismaUnknownRequestError = (
  err: Prisma.PrismaClientUnknownRequestError,
): TGenericErrorResponse => {
  const errorSources: TErrorSources = [
    {
      path: 'Prisma unknown request',
      message: err.message,
    },
  ];

  const statusCode = 500;

  return {
    statusCode,
    message: 'Prisma Client Unknown Request Error',
    errorSources,
  };
};

export default handlePrismaUnknownRequestError;
