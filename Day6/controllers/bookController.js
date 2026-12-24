import * as books from "../services/bookService.js";

const missing = (res) => res.status(404).json({ error: "Book not found" });

async function list(req, res) {
  const query = req.query.q;
  if (query !== undefined && typeof query !== "string") {
    return res.status(400).json({ error: "q phải là chuỗi" });
  }
  const keyword = (query ?? "").trim().toLowerCase();
  const allBooks = await books.list();
  const matches = allBooks.filter(book =>
    book.title.toLowerCase().includes(keyword)
  );
  res.json(matches);
}

async function find(req, res) {
  const book = await books.find(req.params.id);
  if (!book) return missing(res);
  res.json(book);
}

async function create(req, res) {
  const book = await books.create(req.body.title.trim());
  res.status(201).json(book);
}

async function update(req, res) {
  const book = await books.update(req.params.id, req.body.title.trim());
  if (!book) return missing(res);
  res.json(book);
}

async function remove(req, res) {
  if (!await books.remove(req.params.id)) return missing(res);
  res.status(204).end();
}

export { list, find, create, update, remove };