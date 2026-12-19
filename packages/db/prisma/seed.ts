import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || "admin@gearopsy.com";
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminPassword || adminPassword.length < 12) {
    throw new Error(
      "ADMIN_PASSWORD environment variable is required and must be at least 12 characters long."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.author.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
    },
    create: {
      name: "Gearopsy Editorial",
      bio: "Research-based buying advice on smart home gadgets, USB-C charging, and everyday tech accessories.",
      email: adminEmail,
      passwordHash,
    },
  });

  await prisma.category.upsert({
    where: { slug: "smart-home" },
    update: {},
    create: {
      name: "Smart Home",
      slug: "smart-home",
      description:
        "Research-based buying guides and explainers on Matter devices, smart plugs, thermostats, and home automation.",
    },
  });

  await prisma.category.upsert({
    where: { slug: "charging-accessories" },
    update: {},
    create: {
      name: "Charging & Accessories",
      slug: "charging-accessories",
      description:
        "Spec breakdowns and comparisons of GaN chargers, USB-C PD cables, power banks, and MagSafe accessories.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Error seeding database:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
