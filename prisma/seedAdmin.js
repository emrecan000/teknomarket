const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const adminUsername = 'admin';
  const adminPassword = 'trtadmin';
  const existingAdmin = await prisma.user.findUnique({
    where: { username: adminUsername },
  });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        username: adminUsername,
        password: adminPassword,
        role: 'admin',
      },
    });
    console.log('Admin user created.');
  } else {
    console.log('Admin user already exists.');
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
