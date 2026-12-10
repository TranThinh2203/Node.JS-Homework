const http = require('node:http');

const PORT = 3000;

const products = [
  { id: 1, name: 'Tai nghe Bluetooth Sony', price: 850000, category: 'electronics' },
  { id: 2, name: 'Bàn phím cơ không dây', price: 1450000, category: 'electronics' },
  { id: 3, name: 'Chuột gaming Logitech', price: 650000, category: 'electronics' },
  { id: 4, name: 'Áo thun cotton basic', price: 250000, category: 'fashion' },
  { id: 5, name: 'Quần jeans nam', price: 550000, category: 'fashion' },
  { id: 6, name: 'Sách Lập trình Node.js cơ bản', price: 180000, category: 'books' },
];

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  const method = req.method;

  if (method !== 'GET') {
    return sendJson(res, 405, { error: 'Phương thức HTTP không được hỗ trợ' });
  }

  if (pathname === '/products') {
    const categoryParam = parsedUrl.searchParams.get('category');
    const maxPriceParam = parsedUrl.searchParams.get('maxPrice');

    let result = [...products];

    if (categoryParam !== null && categoryParam.trim() !== '') {
      const targetCategory = categoryParam.trim().toLowerCase();
      result = result.filter((p) => p.category.toLowerCase() === targetCategory);
    }

    if (maxPriceParam !== null) {
      const maxPrice = Number(maxPriceParam);
      if (maxPriceParam.trim() === '' || Number.isNaN(maxPrice) || maxPrice < 0) {
        return sendJson(res, 400, {
          error: 'Tham số maxPrice không hợp lệ. Vui lòng nhập một số lớn hơn hoặc bằng 0.',
        });
      }
      result = result.filter((p) => p.price <= maxPrice);
    }

    return sendJson(res, 200, {
      count: result.length,
      data: result,
    });
  }

  const productDetailMatch = pathname.match(/^\/products\/([^/]+)$/);
  if (productDetailMatch) {
    const id = Number(productDetailMatch[1]);

    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, { error: 'ID sản phẩm phải là số nguyên dương.' });
    }

    const product = products.find((p) => p.id === id);
    if (!product) {
      return sendJson(res, 404, { error: `Không tìm thấy sản phẩm có ID = ${id}.` });
    }

    return sendJson(res, 200, { data: product });
  }

  if (pathname === '/stats') {
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + p.price, 0);
    const averagePrice = totalProducts > 0 ? Math.round(totalValue / totalProducts) : 0;

    return sendJson(res, 200, {
      totalProducts,
      totalValue,
      averagePrice,
    });
  }

  return sendJson(res, 404, { error: 'Đường dẫn (Route) không tồn tại.' });
});

server.listen(PORT, () => {
  console.log(`Product Server đang chạy tại http://localhost:${PORT}`);
});