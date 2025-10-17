// const { PrismaClient } = require("../generated/prisma/client");
// const prisma = new PrismaClient();

// // CREATE (POST)
// exports.create = async (req, res) => {
//   try {
//     const data = await prisma.detailOrders.create({
//       data: {
//         order_id: req.body.order_id,
//         product_id: req.body.product_id,
//         quantity: req.body.quantity,
//         price: req.body.price
//       }
//     });

//     res.status(201).json({ message: "Detail order berhasil dibuat", data });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // GET ALL (GET)
// exports.findAll = async (req, res) => {
//   try {
//     const data = await prisma.detailOrders.findMany({
//       include: {
//         product: true,
//         order: true,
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
//     const data = await prisma.detailOrders.findUnique({
//       where: { id },
//       include: {
//         product: true,
//         order: true,
//       },
//     });
//     if (!data) return res.status(404).json({ message: 'Detail Order not found' });
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // UPDATE (PUT /:id)
// exports.update = async (req, res) => {
//   try {
//     const id = parseInt(req.params.id);
//     const data = await prisma.detailOrders.update({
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
//     await prisma.detailOrders.delete({ where: { id } });
//     res.json({ message: 'Detail Order deleted successfully' });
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
    if (user.role !== "admin") return res.status(403).json({ message: "Forbidden: Access denied" });

    const data = await prisma.detailOrders.create({
      data: {
        order_id: req.body.order_id,
        product_id: req.body.product_id,
        quantity: req.body.quantity,
        price: req.body.price,
      },
    });

    res.status(201).json({ message: "Detail order berhasil dibuat", data });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

// GET ALL (GET)
exports.findAll = async (req, res) => {
  try {
    authenticate(req); // semua login user bisa akses

    const data = await prisma.detailOrders.findMany({
      include: {
        product: true,
        order: true,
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
    authenticate(req); // semua login user bisa akses

    const id = parseInt(req.params.id);
    const data = await prisma.detailOrders.findUnique({
      where: { id },
      include: {
        product: true,
        order: true,
      },
    });
    if (!data) return res.status(404).json({ message: "Detail Order not found" });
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
    const data = await prisma.detailOrders.update({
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
    await prisma.detailOrders.delete({ where: { id } });
    res.json({ message: "Detail Order deleted successfully" });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};
