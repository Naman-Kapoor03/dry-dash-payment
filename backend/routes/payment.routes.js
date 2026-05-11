const express = require("express")
const router = express.Router()

const {
  createOrder,
  verifyPayment,
  webhook,
} = require("../controllers/payment.controller")

router.post("/create-order", createOrder)
router.post("/verify", verifyPayment)
router.post("/webhook", webhook)

module.exports = router