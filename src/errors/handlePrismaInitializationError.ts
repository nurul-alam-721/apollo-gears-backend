import { Prisma } from '../../generated/prisma';
import { TErrorSources, TGenericErrorResponse } from '../interfaces/error';

const handlePrismaInitializationError = (
  err: Prisma.PrismaClientInitializationError,
): TGenericErrorResponse => {
  const errorSources: TErrorSources = [
    {
      path: 'Prisma initialization',
      message: err.message,
    },
  ];

  const statusCode = 500;

  return {
    statusCode,
    message: 'Prisma Client Initialization Error',
    errorSources,
  };
};

export default handlePrismaInitializationError;
