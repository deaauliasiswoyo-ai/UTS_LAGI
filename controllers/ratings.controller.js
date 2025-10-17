// const { PrismaClient } = require("../generated/prisma/client");
// const prisma = new PrismaClient();

// // CREATE (POST)
// exports.create = async (req, res) => {
//   try {
//     const data = await prisma.ratings.create({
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
//     const data = await prisma.ratings.findMany({
//       include: {
//         order: true,
//         product: true,
//         buyer: true,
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
//     const id = parseInt(req.params.id);
//     const data = await prisma.ratings.findUnique({
//       where: { id },
//       include: {
//         order: true,
//         product: true,
//         buyer: true,
//       },
//     });
//     if (!data) return res.status(404).json({ message: 'Rating not found' });
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // UPDATE (PUT /:id)
// exports.update = async (req, res) => {
//   try {
//     const id = parseInt(req.params.id);
//     const data = await prisma.ratings.update({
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
//     const id = parseInt(req.params.id);
//     await prisma.ratings.delete({ where: { id } });
//     res.json({ message: 'Rating deleted successfully' });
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

    // Optional: set user_id otomatis dari token
    const data = await prisma.ratings.create({
      data: {
        ...req.body,
        buyer_id: user.id, // pastikan buyer_id diisi dari token
      },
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

    const data = await prisma.ratings.findMany({
      include: {
        order: true,
        product: true,
        buyer: true,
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
    const data = await prisma.ratings.findUnique({
      where: { id },
      include: {
        order: true,
        product: true,
        buyer: true,
      },
    });
    if (!data) return res.status(404).json({ message: "Rating not found" });
    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// UPDATE (PUT /:id)
exports.update = async (req, res) => {
  try {
    const user = authenticate(req);

    if (user.role !== "admin") return res.status(403).json({ message: "Forbidden: Access denied" });

    const id = parseInt(req.params.id);
    const data = await prisma.ratings.update({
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

    if (user.role !== "admin") return res.status(403).json({ message: "Forbidden: Access denied" });

    const id = parseInt(req.params.id);
    await prisma.ratings.delete({ where: { id } });
    res.json({ message: "Rating deleted successfully" });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};
