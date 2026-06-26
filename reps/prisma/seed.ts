import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const adminPassword = await bcrypt.hash("admin123456", 12);
  const userPassword = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@reps.tv" },
    update: {},
    create: {
      email: "admin@reps.tv",
      username: "admin",
      displayName: "REPS Admin",
      password: adminPassword,
      role: "ADMIN",
      isVerified: true,
      bio: "Official REPS platform account",
    },
  });

  const creator1 = await prisma.user.upsert({
    where: { email: "techwave@reps.tv" },
    update: {},
    create: {
      email: "techwave@reps.tv",
      username: "techwave",
      displayName: "TechWave",
      password: userPassword,
      role: "CREATOR",
      isVerified: true,
      bio: "Your go-to channel for all things technology! Reviews, tutorials, and tech news.",
    },
  });

  const creator2 = await prisma.user.upsert({
    where: { email: "gamerpro@reps.tv" },
    update: {},
    create: {
      email: "gamerpro@reps.tv",
      username: "gamerpro",
      displayName: "GamerPro Studios",
      password: userPassword,
      role: "CREATOR",
      isVerified: false,
      bio: "Gaming content, walkthroughs, and live streams!",
    },
  });

  const creator3 = await prisma.user.upsert({
    where: { email: "creativecode@reps.tv" },
    update: {},
    create: {
      email: "creativecode@reps.tv",
      username: "creativecode",
      displayName: "Creative Code",
      password: userPassword,
      role: "CREATOR",
      isVerified: true,
      bio: "Programming tutorials and creative coding projects.",
    },
  });

  const sampleVideos = [
    {
      title: "Building a Full-Stack App with Next.js 15 in 2026",
      description:
        "In this comprehensive tutorial, we'll build a complete full-stack application using Next.js 15, covering everything from setup to deployment. Perfect for intermediate developers looking to level up their skills.",
      category: "Technology",
      tags: ["nextjs", "react", "typescript", "tutorial"],
      authorId: creator3.id,
      views: 125430,
    },
    {
      title: "Top 10 Gaming Moments of 2026",
      description:
        "We've compiled the most epic gaming moments from the past year. Watch as professional gamers pull off incredible feats across multiple games!",
      category: "Gaming",
      tags: ["gaming", "highlights", "esports"],
      authorId: creator2.id,
      views: 89200,
    },
    {
      title: "AI Revolution: How Machine Learning is Changing Everything",
      description:
        "A deep dive into how artificial intelligence is transforming industries from healthcare to entertainment. We explore the latest breakthroughs and what they mean for the future.",
      category: "Technology",
      tags: ["ai", "machinelearning", "technology", "future"],
      authorId: creator1.id,
      views: 234000,
    },
    {
      title: "React vs Vue vs Angular in 2026 — The Ultimate Comparison",
      description:
        "Which JavaScript framework should you learn in 2026? We compare React, Vue, and Angular across performance, developer experience, job market, and ecosystem.",
      category: "Technology",
      tags: ["react", "vue", "angular", "javascript"],
      authorId: creator3.id,
      views: 67800,
    },
    {
      title: "100 Days of Code — Complete Journey",
      description:
        "I documented my 100-day coding journey, starting from scratch and building real projects. Watch the highlights and lessons learned!",
      category: "Education",
      tags: ["coding", "programming", "100daysofcode", "journey"],
      authorId: creator3.id,
      views: 45600,
    },
    {
      title: "Best Budget Gaming Setup 2026",
      description:
        "You don't need to spend thousands to have an amazing gaming setup. Check out these incredible budget-friendly options that won't break the bank!",
      category: "Gaming",
      tags: ["gaming", "setup", "budget", "hardware"],
      authorId: creator2.id,
      views: 156700,
    },
    {
      title: "The Future of the Internet: Web4 Explained",
      description:
        "What comes after Web3? In this video, we explore the concept of Web4 and how decentralized AI networks could reshape how we use the internet.",
      category: "Technology",
      tags: ["web4", "internet", "future", "technology"],
      authorId: creator1.id,
      views: 98300,
    },
    {
      title: "Speed Coding Challenge: Build a Game in 1 Hour",
      description:
        "Can I build a fully functional game in just one hour? Watch as I tackle this speed coding challenge with only vanilla JavaScript!",
      category: "Entertainment",
      tags: ["coding", "challenge", "javascript", "game"],
      authorId: creator3.id,
      views: 203000,
    },
    {
      title: "Cybersecurity in 2026: Protecting Your Digital Life",
      description:
        "With increasing cyber threats, here's everything you need to know to keep yourself safe online in 2026.",
      category: "Technology",
      tags: ["security", "cybersecurity", "privacy", "tech"],
      authorId: creator1.id,
      views: 178000,
    },
    {
      title: "Epic RPG Speedrun — World Record Attempt",
      description:
        "Watch as I attempt to beat the current world record for this classic RPG! Intense gameplay and close calls throughout.",
      category: "Gaming",
      tags: ["speedrun", "rpg", "gaming", "worldrecord"],
      authorId: creator2.id,
      views: 312000,
    },
    {
      title: "Learn TypeScript in 2 Hours — Full Course",
      description:
        "Complete TypeScript course for beginners. From basics to advanced types — everything you need to start using TypeScript today.",
      category: "Education",
      tags: ["typescript", "javascript", "programming", "course"],
      authorId: creator3.id,
      views: 89700,
    },
    {
      title: "Top Tech Gadgets Under $100",
      description:
        "Amazing tech gadgets that won't break the bank. I tested 20 products and these are the ones worth buying!",
      category: "Technology",
      tags: ["gadgets", "tech", "budget", "review"],
      authorId: creator1.id,
      views: 456000,
    },
  ];

  for (const videoData of sampleVideos) {
    const existing = await prisma.video.findFirst({
      where: { title: videoData.title, authorId: videoData.authorId },
    });

    if (!existing) {
      const video = await prisma.video.create({
        data: {
          ...videoData,
          status: "PUBLISHED",
          visibility: "PUBLIC",
          publishedAt: new Date(
            Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000
          ),
          duration: Math.floor(Math.random() * 1800) + 120,
          allowComments: true,
          allowSharing: true,
        },
      });

      await prisma.moderationReport.create({
        data: {
          videoId: video.id,
          status: "APPROVED",
          aiScore: Math.random() * 0.15,
          violationTypes: [],
          autoAction: "APPROVE",
          reviewNotes: "Auto-approved by AI moderation — no violations detected",
        },
      });
    }
  }

  await prisma.subscription.upsert({
    where: {
      subscriberId_channelId: {
        subscriberId: admin.id,
        channelId: creator1.id,
      },
    },
    update: {},
    create: { subscriberId: admin.id, channelId: creator1.id },
  });

  await prisma.subscription.upsert({
    where: {
      subscriberId_channelId: {
        subscriberId: admin.id,
        channelId: creator2.id,
      },
    },
    update: {},
    create: { subscriberId: admin.id, channelId: creator2.id },
  });

  await prisma.subscription.upsert({
    where: {
      subscriberId_channelId: {
        subscriberId: creator1.id,
        channelId: creator3.id,
      },
    },
    update: {},
    create: { subscriberId: creator1.id, channelId: creator3.id },
  });

  console.log("✅ Seed complete!");
  console.log("\n📋 Test Accounts:");
  console.log("  Admin:   admin@reps.tv / admin123456");
  console.log("  Creator: techwave@reps.tv / password123");
  console.log("  Creator: gamerpro@reps.tv / password123");
  console.log("  Creator: creativecode@reps.tv / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
