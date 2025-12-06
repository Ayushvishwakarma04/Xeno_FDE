const prisma = require('../db/prisma');

const getProductsByTenant = async (req, res) => {
  try {
    const tenantId = parseInt(req.params.tenantId);
    
    const products = await prisma.product.findMany({
      where: { tenantId },
    });

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getProductsByTenant,
};
