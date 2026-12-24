const productService = require("../services/productService");

const missingProduct = (res) =>
  res.status(404).json({ error: "Product not found" });
const invalidId = (res) => res.status(400).json({ error: "Invalid id" });

function parsePositiveSafeInt(value) {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    return null;
  }

  const num = Number(value);
  if (!Number.isSafeInteger(num) || num <= 0) {
    return null;
  }

  return num;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateProductBody(body) {
  if (!isPlainObject(body)) {
    return { error: "Request body must be a JSON object" };
  }

  if (typeof body.code !== "string" || !body.code.trim()) {
    return { error: "Product code is required" };
  }

  if (typeof body.name !== "string" || !body.name.trim()) {
    return { error: "Product name is required" };
  }

  if (!Number.isSafeInteger(body.price) || body.price <= 0) {
    return { error: "Price must be a positive integer" };
  }

  if (!Number.isSafeInteger(body.stock) || body.stock < 0) {
    return { error: "Stock must be an integer greater than or equal to 0" };
  }

  return {
    data: {
      code: body.code.trim().toUpperCase(),
      name: body.name.trim(),
      price: body.price,
      stock: body.stock,
    },
  };
}

async function list(req, res) {
  const filters = {
    q: "",
    inStock: false,
  };

  if (req.query.q !== undefined) {
    if (typeof req.query.q !== "string") {
      return res.status(400).json({ error: "Invalid search query q" });
    }
    filters.q = req.query.q.trim().toLowerCase();
  }

  if (req.query.inStock !== undefined) {
    if (typeof req.query.inStock !== "string") {
      return res.status(400).json({ error: "Invalid inStock query" });
    }
    filters.inStock = req.query.inStock === "true";
  }

  return res.json(await productService.list(filters));
}

async function find(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const product = await productService.find(id);
  if (!product) {
    return missingProduct(res);
  }

  return res.json(product);
}

async function create(req, res) {
  const validation = validateProductBody(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const result = await productService.create(validation.data);
  if (result.error === "duplicate_code") {
    return res.status(409).json({ error: "Product code already exists" });
  }

  return res.status(201).json(result.data);
}

async function update(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const validation = validateProductBody(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const result = await productService.update(id, validation.data);
  if (result.error === "not_found") {
    return missingProduct(res);
  }
  if (result.error === "duplicate_code") {
    return res.status(409).json({ error: "Product code already exists" });
  }

  return res.json(result.data);
}

async function remove(req, res) {
  const id = parsePositiveSafeInt(req.params.id);
  if (id === null) {
    return invalidId(res);
  }

  const deleted = await productService.remove(id);
  if (!deleted) {
    return missingProduct(res);
  }

  return res.status(204).end();
}

module.exports = {
  list,
  find,
  create,
  update,
  remove,
};
