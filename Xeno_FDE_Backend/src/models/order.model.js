const prisma = require('../db/prisma');

const upsert = async (shopifyId, data) => {
  return await prisma.order.upsert({
    where: { shopifyId },
    update: data,
    create: { shopifyId, ...data },
  });
};

module.exports = {
  upsert,
};
