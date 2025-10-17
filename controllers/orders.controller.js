// const { PrismaClient } = require("../generated/prisma/client");
// const prisma = new PrismaClient();

// // CREATE (POST)
// exports.create = async (req, res) => {
//   try {
//     const data = await prisma.orders.create({
//       data: req.body,
//     });
//     res.status(201).json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // GET ALL (GET)
// exports.findAll = async (req, res) => {
//   try {
//     const data = await prisma.orders.findMany({
//       include: {
//         user: true,
//         buyer: true,
//         details: true,
//         ratings: true,
//       },
//     });
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // GET BY ID (GET /:id)
// exports.findOne = async (req, res) => {
//   try {
//     const id = parseInt(req.params.id); // ✅ Ubah di sini
//     const data = await prisma.orders.findUnique({
//       where: { id },
//       include: {
//         user: true,
//         buyer: true,
//         details: true,
//         ratings: true,
//       },
//     });
//     if (!data) return res.status(404).json({ message: 'Order not found' });
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // UPDATE (PUT /:id)
// exports.update = async (req, res) => {
//   try {
//     const id = parseInt(req.params.id); // ✅ Ubah di sini
//     const data = await prisma.orders.update({
//       where: { id },
//       data: req.body,
//     });
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // DELETE (DELETE /:id)
// exports.remove = async (req, res) => {
//   try {
//     const id = parseInt(req.params.id); // ✅ Ubah di sini
//     await prisma.orders.delete({ where: { id } });
//     res.json({ message: 'Order deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

const { PrismaClient } = require("../generated/prisma/client");
const jwt = require("jsonwebtoken");
const prisma = new PrismaClient();

// Helper untuk authentication
const authenticate = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const err = new Error("Authentication required");
    err.status = 401;
    throw err;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded; // { id, role, ... }
  } catch (err) {
    const error = new Error("Invalid token");
    error.status = 401;
    throw error;
  }
};

// CREATE (POST)
exports.create = async (req, res) => {
  try {
    const user = authenticate(req);
    // Hanya admin yang bisa buat order baru
    if (user.role !== "admin") return res.status(403).json({ message: "Forbidden: Access denied" });

    const data = await prisma.orders.create({
      data: req.body,
    });
    res.status(201).json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// GET ALL (GET)
exports.findAll = async (req, res) => {
  try {
    authenticate(req); // semua user login bisa akses

    const data = await prisma.orders.findMany({
      include: {
        user: true,
        buyer: true,
        details: true,
        ratings: true,
      },
    });
    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// GET BY ID (GET /:id)
exports.findOne = async (req, res) => {
  try {
    authenticate(req); // semua user login bisa akses

    const id = parseInt(req.params.id);
    const data = await prisma.orders.findUnique({
      where: { id },
      include: {
        user: true,
        buyer: true,
        details: true,
        ratings: true,
      },
    });
    if (!data) return res.status(404).json({ message: "Order not found" });
    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// UPDATE (PUT /:id)
exports.update = async (req, res) => {
  try {
    const user = authenticate(req);
    const id = parseInt(req.params.id);

    // Ambil data order dulu untuk cek owner
    const order = await prisma.orders.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (user.role !== "admin" && user.id !== order.user_id) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    const data = await prisma.orders.update({
      where: { id },
      data: req.body,
    });
    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// DELETE (DELETE /:id)
exports.remove = async (req, res) => {
  try {
    const user = authenticate(req);
    const id = parseInt(req.params.id);

    // Ambil data order dulu untuk cek owner
    const order = await prisma.orders.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (user.role !== "admin" && user.id !== order.user_id) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    await prisma.orders.delete({ where: { id } });
    res.json({ message: "Order deleted successfully" });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};
