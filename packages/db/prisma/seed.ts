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

  const categories = [
    {
      name: "Charging & Power",
      slug: "charging-power",
      description:
        "Research-based buying guides and spec comparisons on GaN chargers, USB-C PD cables, power banks, and wireless charging.",
    },
    {
      name: "Smart Home",
      slug: "smart-home",
      description:
        "Research-based buying guides and explainers on Matter, Thread, smart plugs, lighting, security cameras, and thermostats.",
    },
    {
      name: "Computers & Accessories",
      slug: "computers-accessories",
      description:
        "Buying advice on laptops, monitors, keyboards, mice, webcams, docking stations, and desk accessories.",
    },
    {
      name: "Mobile & Wearables",
      slug: "mobile-wearables",
      description:
        "Research-backed guides on smartphones, tablets, smartwatches, fitness trackers, and mobile accessories.",
    },
    {
      name: "Audio & Entertainment",
      slug: "audio-entertainment",
      description:
        "Comparisons and buying guides for headphones, earbuds, Bluetooth speakers, TVs, and streaming devices.",
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
      },
      create: cat,
    });
  }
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
