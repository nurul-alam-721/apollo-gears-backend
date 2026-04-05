import { Prisma } from '../../generated/prisma';
import { TErrorSources, TGenericErrorResponse } from '../interfaces/error';

const handlePrismaValidationError = (
  err: Prisma.PrismaClientValidationError,
): TGenericErrorResponse => {
  const errorSources: TErrorSources = [
    {
      path: 'Prisma validation',
      message: err.message,
    },
  ];

  const statusCode = 400;

  return {
    statusCode,
    message: 'Validation Error',
    errorSources,
  };
};

export default handlePrismaValidationError;
