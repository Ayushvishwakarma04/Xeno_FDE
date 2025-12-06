const prisma = require('../db/prisma');

const upsert = async (shopifyId, data) => {
  return await prisma.customer.upsert({
    where: { shopifyId },
    update: data,
    create: { shopifyId, ...data },
  });
};

const findByShopifyId = async (shopifyId) => {
  return await prisma.customer.findUnique({
    where: { shopifyId },
  });
};

module.exports = {
  upsert,
  findByShopifyId,
};
