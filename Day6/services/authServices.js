import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

function publicUser(user) {
  return { id: user._id, email: user.email, role: user.role };
}

async function register(email, password) {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, role: "member" });
  return publicUser(user);
}

async function login(email, password) {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return null;
  }
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: user._id,
    algorithm: "HS256",
    expiresIn: "1h"
  });
  return { token, user: publicUser(user) };
}

async function findUser(id) {
  const user = await User.findById(id);
  return user ? publicUser(user) : null;
}

export { register, login, findUser };