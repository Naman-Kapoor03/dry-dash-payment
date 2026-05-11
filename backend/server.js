require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bodyParser = require("body-parser")

const paymentRoutes = require("./routes/payment.routes")

const app = express()

app.use(cors())

app.use(bodyParser.json())

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected")
  })
  .catch((err) => {
    console.log(err)
  })

app.use("/payment", paymentRoutes)

app.get("/", (req, res) => {
  res.send("Server Running")
})

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})