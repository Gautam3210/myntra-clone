const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv").config();
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");

const { getStoredItems, storeItems } = require("./data/items");

const corsParse = {
  origin: "http://localhost:5173",
};

const app = express();
app.use(express.json());

app.use(bodyParser.json());
app.use(cors(corsParse));

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

const instance = new Razorpay({
  key_id: process.env.key_id,
  key_secret: process.env.key_secret,
});

app.post("/payment-success", (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
    req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.key_secret)
    .update(body.toString())
    .digest("hex");

  const isAuth = expectedSignature === razorpay_signature;
  console.log(isAuth);
  if (isAuth) {
    res.send("payment successful");
  } else {
    res.send("unsuccessful");
  }
});

app.get("/create-payment", (req, res) => {
  res.json({ key_id: process.env.key_id, key_secret: process.env.key_secret });
});

app.post("/create-payment", (req, res) => {
  const options = {
    amount: Number(req.body.payment * 100),
    currency: "INR",
    receipt: "order_rcptid_11",
  };
  instance.orders.create(options, function (err, order) {
    console.log(order);
    res.status(200).json(order);
  });
});

app.get("/items", async (req, res) => {
  const storedItems = await getStoredItems();
  // await new Promise((resolve, reject) => setTimeout(() => resolve(), 1000));
  res.json({ items: storedItems });
});

app.get("/items/:id", async (req, res) => {
  const storedItems = await getStoredItems();
  const item = storedItems.find((item) => item.id === req.params.id);
  res.json({ item });
});

app.post("/items", async (req, res) => {
  const existingItems = await getStoredItems();
  const itemData = req.body;
  const newItem = {
    ...itemData,
    id: Math.random().toString(),
  };
  const updatedItems = [newItem, ...existingItems];
  await storeItems(updatedItems);
  res.status(201).json({ message: "Stored new item.", item: newItem });
});

const PORT = 8080;

app.listen(PORT, () => {
  console.log(`server running at ${PORT}`);
});
