import { Server } from 'http';
import app from './app';
import config from './config';
import { prisma } from './lib/prisma';

let server: Server;

process.on('uncaughtException', (err) => {
  console.error('😈 uncaughtException is detected, shutting down ...', err);
  process.exit(1);
});

async function main() {
  try {
    await prisma.$connect();
    console.log('🔗 Database connected successfully');

    server = app.listen(config.port, () => {
      console.log(`Example app listening on port ${config.port}`);
    });
  } catch (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
}

main();

process.on('unhandledRejection', async (err) => {
  console.error('😈 unhandledRejection is detected, shutting down ...', err);
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(1);
    });
  } else {
    await prisma.$disconnect();
    process.exit(1);
  }
});

const gracefulShutdown = async () => {
  console.log('Signal received. Shutting down gracefully...');
  if (server) {
    server.close(async () => {
      console.log('Closed out remaining express connections.');
      await prisma.$disconnect();
      console.log('Database disconnected.');
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    console.log('Database disconnected.');
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
