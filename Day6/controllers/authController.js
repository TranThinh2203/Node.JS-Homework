import validator from "validator";
import bcrypt from "bcryptjs";
import * as auth from "../services/authService.js";

function credentials(body) {
  if (typeof body?.email !== "string" || typeof body?.password !== "string") {
    return null;
  }
  const email = body.email.trim().toLowerCase();
  const password = body.password;
  if (!validator.isEmail(email) || password.length < 8 || bcrypt.truncates(password)) {
    return null;
  }
  return { email, password };
}

async function register(req, res) {
  const input = credentials(req.body);
  if (!input) {
    return res.status(400).json({ error: "Email hoặc password sai định dạng" });
  }
  try {
    const user = await auth.register(input.email, input.password);
    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email đã đăng ký" });
    }
    throw error;
  }
}

async function login(req, res) {
  const input = credentials(req.body);
  if (!input) {
    return res.status(400).json({ error: "Email hoặc password sai định dạng" });
  }
  const result = await auth.login(input.email, input.password);
  if (!result) {
    return res.status(401).json({ error: "Sai email hoặc password" });
  }
  res.json(result);
}

function logout(req, res) {
  return res.status(204).end();
}

function me(req, res) {
  return res.json(req.user);
}
