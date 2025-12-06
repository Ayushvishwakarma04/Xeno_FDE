const prisma = require('../db/prisma');

const upsert = async (shopifyId, data) => {
  return await prisma.product.upsert({
    where: { shopifyId },
    update: data,
    create: { shopifyId, ...data },
  });
};

module.exports = {
  upsert,
};
