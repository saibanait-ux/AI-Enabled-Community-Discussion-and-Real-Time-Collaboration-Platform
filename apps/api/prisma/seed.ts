import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Technology", slug: "technology" },
    { name: "Artificial Intelligence", slug: "artificial-intelligence" },
    { name: "Programming", slug: "programming" },
    { name: "Education", slug: "education" },
    { name: "Career & Jobs", slug: "career-jobs" }
  ];

  const tags = [
    { name: "Python", slug: "python" },
    { name: "JavaScript", slug: "javascript" },
    { name: "AI", slug: "ai" },
    { name: "Web Development", slug: "web-development" },
    { name: "Projects", slug: "projects" },
    { name: "Help", slug: "help" }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category
    });
  }

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag
    });
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
