import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      passwordHash: "hashed-password",
      firstName: "Demo",
      lastName: "User",
    },
  });

  const company = await prisma.company.create({
    data: {
      name: "Acme Corp",
      website: "https://acme.example.com",
      industry: "Technology",
      userId: user.id,
    },
  });

  await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      jobTitle: "Senior Software Engineer",
      status: "applied",
      appliedAt: new Date(),
    },
  });

  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
