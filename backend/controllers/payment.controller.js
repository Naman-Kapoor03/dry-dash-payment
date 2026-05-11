const crypto = require("crypto")
const razorpay = require("../config/razorpay")
const Order = require("../models/Order")
const Payment = require("../models/Payment")

exports.createOrder = async (req, res) => {
  try {
    const { amount, paymentMethod, userId } = req.body

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    }

    const razorpayOrder = await razorpay.orders.create(options)

    const order = await Order.create({
      userId,
      amount,
      paymentMethod,
      razorpayOrderId: razorpayOrder.id,
    })

    res.json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
      dbOrderId: order._id,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      method,
      dbOrderId,
    } = req.body

    const body = razorpay_order_id + "|" + razorpay_payment_id

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex")

    const isAuthentic = expectedSignature === razorpay_signature

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
      })
    }

    await Payment.create({
      orderId: dbOrderId,
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      razorpaySignature: razorpay_signature,
      amount,
      method,
      status: "success",
    })

    await Order.findByIdAndUpdate(dbOrderId, {
      status: "paid",
    })

    res.json({
      success: true,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

exports.webhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET

    const shasum = crypto.createHmac("sha256", secret)

    shasum.update(JSON.stringify(req.body))

    const digest = shasum.digest("hex")

    if (digest === req.headers["x-razorpay-signature"]) {
      const event = req.body.event

      if (event === "payment.captured") {
        const payment = req.body.payload.payment.entity

        await Payment.findOneAndUpdate(
          {
            razorpayPaymentId: payment.id,
          },
          {
            status: "captured",
          }
        )
      }

      res.json({
        success: true,
      })
    } else {
      res.status(400).json({
        success: false,
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}