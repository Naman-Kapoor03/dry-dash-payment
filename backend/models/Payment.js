const mongoose = require("mongoose")

const paymentSchema = new mongoose.Schema(
  {
    orderId: String,
    razorpayPaymentId: String,
    razorpayOrderId: String,
    razorpaySignature: String,
    amount: Number,
    method: String,
    status: String,
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model("Payment", paymentSchema)