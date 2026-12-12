const { importStock, exportStock, getLowStock } = require('./inventory');

try {
  const lowStockItems = getLowStock(5);
  console.log('Danh sách hàng sắp hết (ngưỡng <= 5):', lowStockItems);

  const importedProduct = importStock(1, 10);
  console.log(
    `Sau khi nhập kho: ${importedProduct.name} - Số lượng hiện tại: ${importedProduct.quantity}`
  );

  const exportedProduct = exportStock(2, 4);
  console.log(
    `Sau khi xuất kho: ${exportedProduct.name} - Số lượng hiện tại: ${exportedProduct.quantity}`
  );
} catch (error) {
  console.error('Lỗi:', error.message);
}