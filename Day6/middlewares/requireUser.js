import jwt from "jsonwebtoken";
import * as auth from "../services/authService.js";

export default async function requireUser(req, res, next) {
  const header = req.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Thiếu Bearer token" });
  }
  const token = header.slice(7);
  if (!token) {
    return res.status(401).json({ error: "Thiếu Bearer token" });
  }
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ error: "Token sai hoặc hết hạn" });
  }
  req.user = await auth.findUser(payload.sub);
  if (!req.user) {
    return res.status(401).json({ error: "Tài khoản không tồn tại" });
  }
  next();
}