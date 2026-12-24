const products = [
  { id: 1, code: "SP01", name: "Sổ tay", price: 25000, stock: 10 },
  { id: 2, code: "SP02", name: "Bút bi", price: 5000, stock: 0 },
];
let nextId = 3;

function hasDuplicateCode(code, excludeId = null) {
  return products.some((item) => item.code === code && item.id !== excludeId);
}

function list(filters = {}) {
  return products
    .filter((product) => {
      if (
        filters.q &&
        !product.name
          .normalize("NFC")
          .toLowerCase()
          .includes(filters.q.normalize("NFC").toLowerCase())
      ) {
        return false;
      }
      if (filters.inStock && product.stock <= 0) {
        return false;
      }
      return true;
    })
    .map((product) => ({ ...product }));
}

function find(id) {
  const product = products.find((item) => item.id === id);
  return product ? { ...product } : null;
}

function create({ code, name, price, stock }) {
  if (hasDuplicateCode(code)) {
    return { error: "duplicate_code" };
  }

  const product = {
    id: nextId++,
    code,
    name,
    price,
    stock,
  };
  products.push(product);
  return { data: { ...product } };
}

function update(id, { code, name, price, stock }) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    return { error: "not_found" };
  }

  if (hasDuplicateCode(code, id)) {
    return { error: "duplicate_code" };
  }

  product.code = code;
  product.name = name;
  product.price = price;
  product.stock = stock;

  return { data: { ...product } };
}

function remove(id) {
  const index = products.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }

  products.splice(index, 1);
  return true;
}

module.exports = {list, find, create, update, remove,};
