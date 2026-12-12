const products = require('./products');

function validateAmount(amount) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error('Số lượng nhập/xuất phải là số nguyên dương.');
  }
}

function findProductById(id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new Error(`Không tìm thấy sản phẩm với ID = ${id}.`);
  }
  return product;
}

function importStock(id, amount) {
  validateAmount(amount);
  const product = findProductById(id);
  product.quantity += amount;
  return product;
}

function exportStock(id, amount) {
  validateAmount(amount);
  const product = findProductById(id);
  if (amount > product.quantity) {
    throw new Error(
      `Không thể xuất ${amount} sản phẩm "${product.name}" vì tồn kho chỉ còn ${product.quantity}.`
    );
  }
  product.quantity -= amount;
  return product;
}

function getLowStock(threshold) {
  if (typeof threshold !== 'number' || Number.isNaN(threshold) || threshold < 0) {
    throw new Error('Ngưỡng tồn kho phải là số lớn hơn hoặc bằng 0.');
  }
  return products.filter((item) => item.quantity <= threshold);
}

module.exports = {
  importStock,
  exportStock,
  getLowStock
};