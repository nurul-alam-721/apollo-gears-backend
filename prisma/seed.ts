import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";
import config from "../src/config";
import { UserRole } from "../generated/prisma";

const seedAdmin = async () => {
  const adminEmail = "admin@gmail.com";
  const adminPassword = "admin123";

  // Check if admin already exists
  const isUserExist = await prisma.user.findUnique({
    where: {
      email: adminEmail,
    },
  });

  if (isUserExist) {
    console.log("Admin already exists!");
    return;
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(
    adminPassword,
    Number(config.bcrypt_salt_rounds) || 12
  );

  // Create the admin user
  await prisma.user.create({
    data: {
      name: "Admin User",
      email: adminEmail,
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  console.log("Admin user created successfully!");
};

seedAdmin()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
