const prisma = require('../db/prisma');

const findById = async (id) => {
  return await prisma.tenant.findUnique({
    where: { id },
  });
};

module.exports = {
  findById,
};
