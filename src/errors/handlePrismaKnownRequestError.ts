import { Prisma } from '../../generated/prisma';
import { TErrorSources, TGenericErrorResponse } from '../interfaces/error';

const handlePrismaKnownRequestError = (
  err: Prisma.PrismaClientKnownRequestError,
): TGenericErrorResponse => {
  let statusCode = 400;
  let message = 'Prisma Client Known Request Error';
  let errorSources: TErrorSources = [
    {
      path: '',
      message: err.message,
    },
  ];

  if (err.code === 'P2002') {
    statusCode = 409;
    const target = err.meta?.target as string[];
    const duplicateFields = target ? target.join(', ') : 'field';
    message = 'Duplicate Entry Error';
    errorSources = [
      {
        path: duplicateFields,
        message: `${duplicateFields} already exists.`,
      },
    ];
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record Not Found';
    errorSources = [
      {
        path: '',
        message: (err.meta?.cause as string) || 'Record not found!',
      },
    ];
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Foreign Key Constraint Error';
    errorSources = [
      {
        path: '',
        message: 'Invalid foreign key constraint occurred.',
      },
    ];
  }

  return {
    statusCode,
    message,
    errorSources,
  };
};

export default handlePrismaKnownRequestError;
