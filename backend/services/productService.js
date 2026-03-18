const db = require('../config/database');

/**
 * PRODUCT SERVICE
 * All product business logic lives here.
 */

const getAllProducts = async (filters = {}) => {
  const { data, count } = await db.products.findAll(filters);
  return {
    products: data,
    total: count,
    page: filters.page || 1,
    limit: filters.limit || 12,
    totalPages: Math.ceil(count / (filters.limit || 12))
  };
};

const getProductById = async (id) => {
  const product = await db.products.findById(id);
  if (!product) throw new Error('Product not found');
  return product;
};

const createProduct = async (productData) => {
  const { name, price, description, category, image_url } = productData;

  if (!name || !price || !category) {
    throw new Error('Name, price, and category are required');
  }

  if (isNaN(price) || price <= 0) {
    throw new Error('Price must be a positive number');
  }

  return await db.products.create({
    name,
    price: parseFloat(price),
    description: description || '',
    category,
    image_url: image_url || ''
  });
};

const updateProduct = async (id, updates) => {
  // Ensure product exists
  await getProductById(id);

  if (updates.price && (isNaN(updates.price) || updates.price <= 0)) {
    throw new Error('Price must be a positive number');
  }

  if (updates.price) updates.price = parseFloat(updates.price);
  return await db.products.update(id, updates);
};

const deleteProduct = async (id) => {
  await getProductById(id);
  return await db.products.delete(id);
};

const getProductCount = async () => {
  return await db.products.count();
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductCount
};
