import bcrypt from "bcryptjs";
import { PostStatus, PostType, PrismaClient } from "@prisma/client";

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

  const author = await prisma.author.upsert({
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

  const smartHome = await prisma.category.upsert({
    where: { slug: "smart-home" },
    update: {},
    create: {
      name: "Smart Home",
      slug: "smart-home",
      description:
        "Research-based buying guides and explainers on Matter devices, smart plugs, thermostats, and home automation.",
    },
  });

  const charging = await prisma.category.upsert({
    where: { slug: "charging-accessories" },
    update: {},
    create: {
      name: "Charging & Accessories",
      slug: "charging-accessories",
      description:
        "Spec breakdowns and comparisons of GaN chargers, USB-C PD cables, power banks, and MagSafe accessories.",
    },
  });

  const tagSpecs = [
    { name: "USB-C", slug: "usb-c" },
    { name: "GaN Chargers", slug: "gan-chargers" },
    { name: "Matter", slug: "matter" },
    { name: "Smart Plugs", slug: "smart-plugs" },
    { name: "MagSafe", slug: "magsafe" },
  ];

  const tags = await Promise.all(
    tagSpecs.map((tag) =>
      prisma.tag.upsert({
        where: { slug: tag.slug },
        update: {},
        create: tag,
      })
    )
  );

  const tagBySlug = Object.fromEntries(tags.map((t) => [t.slug, t]));

  const now = new Date();

  const posts = [
    {
      title: "65W vs 100W GaN Chargers: Which Wattage Do You Actually Need?",
      slug: "65w-vs-100w-gan-chargers-comparison",
      excerpt:
        "A research-based analysis comparing 65W and 100W GaN USB-C chargers across laptop power profiles, multi-port power splitting, and travel weight.",
      type: PostType.COMPARISON,
      status: PostStatus.PUBLISHED,
      publishedAt: now,
      readingTime: 6,
      categoryId: charging.id,
      authorId: author.id,
      seoTitle: "65W vs 100W GaN Chargers: Which Wattage Should You Buy?",
      seoDescription:
        "Compare 65W and 100W GaN USB-C chargers by laptop wattage, multi-port power distribution, and size in this research-based analysis.",
      keyTakeaway:
        "Choose a 65W GaN charger if you travel light with an ultrabook and phone; step up to 100W if you charge a 14-to-16-inch performance laptop or routinely power two devices at full speed simultaneously.",
      faq: [
        {
          question: "Can a 100W GaN charger damage a phone or smaller laptop?",
          answer:
            "No. USB-C Power Delivery (USB-PD) negotiates voltage and amperage between the charger and device, so a phone only draws what it supports.",
        },
        {
          question: "Why does a multi-port 65W charger slow down when I plug in a second device?",
          answer:
            "Most multi-port GaN chargers dynamically split total output—for example, 45W + 20W—whenever two ports are active.",
        },
      ],
      tagIds: [tagBySlug["usb-c"].id, tagBySlug["gan-chargers"].id],
      content: `## How 65W and 100W GaN Chargers Differ

Gallium nitride (GaN) semiconductors switch faster and run cooler than traditional silicon, allowing compact wall bricks to deliver high USB-C Power Delivery (USB-PD) wattage. This research-based analysis compares 65W and 100W GaN chargers using manufacturer USB-PD specifications.

## Which Wattage Matches Your Laptop?

| Spec | 65W GaN Charger | 100W GaN Charger |
| --- | --- | --- |
| Typical single-port max | 65W (20V / 3.25A) | 100W (20V / 5A) |
| Two-port split (typical) | 45W + 20W | 65W + 30W |
| Best for | Ultrabooks, tablets, phones | 14"–16" laptops, dual-device desks |
| Weight range (approx.) | 110g – 140g | 180g – 230g |

## When Should You Pick 65W vs 100W?

- **Pick 65W** if your primary laptop ships with a 30W–65W adapter and you want the smallest possible travel brick.
- **Pick 100W** if you want a full 65W for your laptop *while* fast-charging a phone at 30W, or if your laptop supports 96W–100W USB-PD input.

## Sources

- USB Implementers Forum (USB-IF) USB Power Delivery Specification
- Manufacturer datasheets for Anker, Ugreen, and Satechi GaN adapters`,
    },
    {
      title: "Matter Smart Plugs Explained: What to Check Before Buying",
      slug: "matter-smart-plugs-buying-guide",
      excerpt:
        "A research-based buying guide covering Matter-over-Wi-Fi vs Matter-over-Thread smart plugs, energy monitoring, and hub requirements.",
      type: PostType.BUYING_GUIDE,
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24),
      readingTime: 5,
      categoryId: smartHome.id,
      authorId: author.id,
      seoTitle: "Matter Smart Plugs Buying Guide: Wi-Fi vs Thread & Hubs",
      seoDescription:
        "Learn what to check before buying a Matter smart plug, including Thread border routers, energy monitoring, and UL safety ratings.",
      keyTakeaway:
        "Before buying a Matter smart plug, check whether it uses Wi-Fi or Thread (which requires a Thread Border Router), verify its maximum amperage rating (15A for US outlets), and confirm whether energy monitoring is exposed in your preferred smart home app.",
      faq: [
        {
          question: "Do all Matter smart plugs require a hub?",
          answer:
            "Matter-over-Wi-Fi plugs connect directly to your router, though you still need a Matter controller (like an Apple TV, HomePod, or Echo) for automations. Matter-over-Thread plugs require a Thread Border Router.",
        },
        {
          question: "Can I use a smart plug with a space heater?",
          answer:
            "Generally no. Most smart plugs are rated for 15A resistive loads, and continuous high-draw appliances like space heaters can overheat outlets or exceed manufacturer safety guidelines.",
        },
      ],
      tagIds: [tagBySlug["matter"].id, tagBySlug["smart-plugs"].id],
      content: `## Why Matter Matters for Smart Plugs

Matter is an open smart home standard maintained by the Connectivity Standards Alliance (CSA). In a research-based analysis of current US smart plugs, Matter removes ecosystem lock-in so one plug can work across Apple Home, Google Home, and Amazon Alexa.

## Matter-over-Wi-Fi vs. Matter-over-Thread

| Feature | Matter-over-Wi-Fi | Matter-over-Thread |
| --- | --- | --- |
| Extra radio needed | None (2.4 GHz Wi-Fi) | Thread Border Router |
| Local mesh reliability | Depends on Wi-Fi router | Self-healing mesh |
| Setup | QR code scan | QR code scan |

## What Specs Should You Check?

1. **UL or ETL certification**: Look for independent safety certification for 120V / 15A US circuits.
2. **Compact form factor**: Ensure the plug does not block the second outlet on a standard duplex receptacle.
3. **Energy monitoring**: Check whether power-usage reporting works inside your specific controller app, not just the maker's proprietary app.

## Sources

- Connectivity Standards Alliance (CSA) Matter Specification
- UL 498 / UL 916 US safety standards documentation`,
    },
    {
      title: "Qi2 vs MagSafe: What Actually Changed for Wireless Charging?",
      slug: "qi2-vs-magsafe-wireless-charging-explainer",
      excerpt:
        "A research-based explainer breaking down the Qi2 Magnetic Power Profile, 15W charging speeds, and compatibility with iPhone and Android.",
      type: PostType.EXPLAINER,
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 48),
      readingTime: 4,
      categoryId: charging.id,
      authorId: author.id,
      seoTitle: "Qi2 vs MagSafe Explained: Speeds, Magnets & Compatibility",
      seoDescription:
        "Understand the difference between Qi2 and Apple MagSafe, including 15W wireless charging speeds and cross-device compatibility.",
      keyTakeaway:
        "Qi2 adopts Apple's magnetic alignment ring (Magnetic Power Profile) into an open Wireless Power Consortium standard, enabling 15W magnetic wireless charging on certified accessories without proprietary MagSafe licensing.",
      faq: [
        {
          question: "Does Qi2 charge an iPhone at 15W?",
          answer:
            "Yes. Compatible iPhone models (iPhone 13 and later with iOS 17.2+, and iPhone 12 with iOS 17.4+) support 15W wireless charging on certified Qi2 chargers.",
        },
        {
          question: "Are MagSafe cases compatible with Qi2 chargers?",
          answer:
            "Yes. Because Qi2 uses the same magnetic ring geometry, MagSafe-compatible cases align properly with Qi2 pads and stands.",
        },
      ],
      tagIds: [tagBySlug["magsafe"].id, tagBySlug["usb-c"].id],
      content: `## What Is Qi2?

Qi2 is the Wireless Power Consortium's (WPC) updated wireless charging standard. Its headline addition is the **Magnetic Power Profile (MPP)**, built directly on Apple's MagSafe magnet geometry.

## Qi2 vs. Original MagSafe at a Glance

| Attribute | Apple MagSafe (Gen 1) | Qi2 (MPP) |
| --- | --- | --- |
| Standard owner | Apple (MFi) | Wireless Power Consortium |
| Max power (typical) | 15W | 15W |
| Magnetic alignment | Yes | Yes |
| Cross-brand certification | Apple-only | Open standard |

## What Should Buyers Look For?

- **Official Qi2 logo**: Avoid vague "15W magnetic" claims that only deliver 7.5W to iPhones.
- **Included power brick**: Many Qi2 stands require a 20W or 30W USB-C PD adapter that is sold separately.

## Sources

- Wireless Power Consortium (WPC) Qi2 Specification Overview
- Apple Support documentation on MagSafe and Qi2 wireless charging`,
    },
  ];

  for (const post of posts) {
    const { tagIds, ...postData } = post;
    await prisma.post.upsert({
      where: { slug: postData.slug },
      update: {
        ...postData,
        tags: {
          set: tagIds.map((id) => ({ id })),
        },
      },
      create: {
        ...postData,
        tags: {
          connect: tagIds.map((id) => ({ id })),
        },
      },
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
