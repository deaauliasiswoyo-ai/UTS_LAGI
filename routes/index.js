// const router = require('express').Router();

// router.use('/student', require('./student'));

// router.get('/', (req, res) => {
//   res.json({
//     message: 'Saya berhasil menginstall express!'
//   })
// });


// router.post('/', (req, res) => {
//   res.json({
//     message: 'Ini adalah halaman POST!'
//   })
// });

// router.put('/', (req, res) => {
//   res.json({
//     message: 'Ini adalah halaman PUT!'
//   })
// });

// router.delete('/', (req, res) => {
//   res.json({
//     message: 'Ini adalah halaman DELETE!'
//   })
// });


// module.exports = router;

const express = require("express");
const router = express.Router();

const usersController = require("../controllers/users.controller");
const productsController = require("../controllers/products.controller");
const ordersController = require("../controllers/orders.controller");
const ratingsController = require("../controllers/ratings.controller");
const detailOrdersController = require("../controllers/detailOrders.controller");
const vouchersController = require("../controllers/vouchers.controller");

const { authenticate, authorize } = require("../middlewares/auth");
router.post('/login', usersController.login);

// ------------------- USERS -------------------
router.post("/users", authenticate, authorize(["admin"]), usersController.create);
router.get("/users", authenticate, usersController.findAll);
router.get("/users/:id", authenticate, usersController.findOne);
router.put("/users/:id", authenticate, usersController.update); // controller sudah handle role
router.delete("/users/:id", authenticate, authorize(["admin"]), usersController.remove);

// ------------------- PRODUCTS -------------------
router.post("/products", authenticate, authorize(["admin"]), productsController.create);
router.get("/products", authenticate, productsController.findAll);
router.get("/products/:id", authenticate, productsController.findOne);
router.put("/products/:id", authenticate, authorize(["admin"]), productsController.update);
router.delete("/products/:id", authenticate, authorize(["admin"]), productsController.remove);

// ------------------- ORDERS -------------------
router.post("/orders", authenticate, authorize(["admin"]), ordersController.create);
router.get("/orders", authenticate, ordersController.findAll);
router.get("/orders/:id", authenticate, ordersController.findOne);
router.put("/orders/:id", authenticate, ordersController.update); // controller handle role owner/admin
router.delete("/orders/:id", authenticate, ordersController.remove); // controller handle role owner/admin

// ------------------- RATINGS -------------------
router.post("/ratings", authenticate, ratingsController.create); // user bisa buat rating
router.get("/ratings", authenticate, ratingsController.findAll);
router.get("/ratings/:id", authenticate, ratingsController.findOne);
router.put("/ratings/:id", authenticate, authorize(["admin"]), ratingsController.update);
router.delete("/ratings/:id", authenticate, authorize(["admin"]), ratingsController.remove);

// ------------------- DETAIL ORDERS -------------------
router.post("/detail-orders", authenticate, authorize(["admin"]), detailOrdersController.create);
router.get("/detail-orders", authenticate, detailOrdersController.findAll);
router.get("/detail-orders/:id", authenticate, detailOrdersController.findOne);
router.put("/detail-orders/:id", authenticate, authorize(["admin"]), detailOrdersController.update);
router.delete("/detail-orders/:id", authenticate, authorize(["admin"]), detailOrdersController.remove);

// ------------------- VOUCHERS -------------------
router.post("/vouchers", authenticate, authorize(["admin"]), vouchersController.create);
router.get("/vouchers", authenticate, vouchersController.findAll);
router.get("/vouchers/:id", authenticate, vouchersController.findOne);
router.put("/vouchers/:id", authenticate, authorize(["admin"]), vouchersController.update);
router.delete("/vouchers/:id", authenticate, authorize(["admin"]), vouchersController.remove);

module.exports = router;
