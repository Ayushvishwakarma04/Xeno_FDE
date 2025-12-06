const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ACCESS_TOKEN;

  if (!domain || !token) {
    throw new Error('SHOPIFY_STORE_DOMAIN and SHOPIFY_ACCESS_TOKEN must be set in .env');
  }

  const tenant = await prisma.tenant.upsert({
    where: { id: 1 },
    update: {
      name: domain.split('.')[0],
      domain: domain,
      apiToken: token,
    },
    create: {
      id: 1,
      name: domain.split('.')[0],
      domain: domain,
      apiToken: token,
    },
  });

  console.log('Seeded tenant:', tenant);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
