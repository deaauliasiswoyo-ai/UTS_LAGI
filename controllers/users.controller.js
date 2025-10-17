const { PrismaClient } = require("../generated/prisma/client");
const jwt = require("jsonwebtoken");
const prisma = new PrismaClient();
require("dotenv").config(); // ✅ pastikan ada file .env di root project

// =============================
// 🔐 Helper Authentication
// =============================
const authenticate = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const err = new Error("Authentication required");
    err.status = 401;
    throw err;
  }

  const token = authHeader.split(" ")[1];
  try {
    // ✅ gunakan JWT_SECRET dari .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded; // { email, role, id, ... }
  } catch (err) {
    const error = new Error("Invalid token");
    error.status = 401;
    throw error;
  }
};

// =============================
// 🧩 LOGIN
// =============================
exports.login = async (req, res) => {
  console.log(req.body);
  const { email, password } = req.body;

  // contoh login sederhana (bisa diganti nanti dengan DB check)
  if (email === "Dea@gmail.com" && password === "123456") {
    // role default = admin
    const token = jwt.sign(
      { email, role: "admin" },
      process.env.JWT_SECRET, // ✅ ambil dari .env
      { expiresIn: "1h" }
    );
    return res.status(200).json({
      message: "Login berhasil",
      token: token
    });
  }

  return res.status(401).json({ message: "Email atau password salah" });
};

// =============================
// ➕ CREATE (POST)
// =============================
exports.create = async (req, res) => {
  try {
    const user = authenticate(req);
    if (user.role !== "admin") return res.status(403).json({ message: "Forbidden: Access denied" });

    const data = await prisma.users.create({
      data: req.body,
    });

    res.status(201).json({
      message: "User berhasil ditambahkan",
      data,
    });
  } catch (error) {
    console.error("❌ ERROR CREATE USER:", error);
    res.status(error.status || 500).json({ error: error.message });
  }
};

// =============================
// 📋 GET ALL
// =============================
exports.findAll = async (req, res) => {
  try {
    const user = authenticate(req);
    let data;

    if (user.role === "admin") {
      data = await prisma.users.findMany();
    } else {
      data = await prisma.users.findMany({ where: { id: user.id } });
    }

    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// =============================
// 🔍 GET BY ID
// =============================
exports.findOne = async (req, res) => {
  try {
    const user = authenticate(req);
    const id = parseInt(req.params.id);

    if (user.role !== "admin" && user.id !== id) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    const data = await prisma.users.findUnique({ where: { id } });
    if (!data) return res.status(404).json({ message: "User not found" });

    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// =============================
// ✏️ UPDATE
// =============================
exports.update = async (req, res) => {
  try {
    const user = authenticate(req);
    const id = parseInt(req.params.id);

    if (user.role !== "admin" && user.id !== id) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    const data = await prisma.users.update({
      where: { id },
      data: req.body,
    });

    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// =============================
// ❌ DELETE
// =============================
exports.remove = async (req, res) => {
  try {
    const user = authenticate(req);
    const id = parseInt(req.params.id);

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    await prisma.users.delete({ where: { id } });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};