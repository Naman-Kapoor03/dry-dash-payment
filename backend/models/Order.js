const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema(
  {
    userId: String,
    amount: Number,
    paymentMethod: String,
    status: {
      type: String,
      default: "pending",
    },
    razorpayOrderId: String,
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model("Order", orderSchema)