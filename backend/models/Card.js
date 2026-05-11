const mongoose = require("mongoose")

const cardSchema = new mongoose.Schema(
  {
    userId: String,
    cardHolder: String,
    last4: String,
    expiry: String,
    cardType: String,
    token: String,
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model("Card", cardSchema)