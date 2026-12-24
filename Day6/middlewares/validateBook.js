export default function validateBook(req, res, next) {
  if (typeof req.body?.title !== "string" || !req.body.title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  next();
}