const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const DATA_FILE = path.join(__dirname, "data.json");

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// محصولات اولیه فروشگاه
const defaultProducts = [
  { id: 1, name: "رژ لب", price: 250000, image: "images/1.jpg", description: "رژ لب باکیفیت" },
  { id: 2, name: "کرم پودر", price: 450000, image: "images/2.jpg", description: "کرم پودر مناسب آرایش روزانه" },
  { id: 3, name: "ریمل", price: 320000, image: "images/3.jpg", description: "ریمل حجم دهنده" },
  { id: 4, name: "پنکیک", price: 380000, image: "images/4.jpg", description: "پنکیک آرایشی" },
  { id: 5, name: "رژگونه", price: 290000, image: "images/5.jpg", description: "رژگونه با رنگ زیبا" },
  { id: 6, name: "سایه چشم", price: 520000, image: "images/6.jpg", description: "پالت سایه چشم" }
];

// خواندن اطلاعات
function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initialData = {
        products: defaultProducts,
        orders: [],
        messages: []
      };

      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(initialData, null, 2),
        "utf8"
      );

      return initialData;
    }

    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    return {
      products: Array.isArray(data.products) ? data.products : defaultProducts,
      orders: Array.isArray(data.orders) ? data.orders : [],
      messages: Array.isArray(data.messages) ? data.messages : []
    };
  } catch (error) {
    console.error("خطا در خواندن اطلاعات:", error);
    return {
      products: defaultProducts,
      orders: [],
      messages: []
    };
  }
}

// ذخیره اطلاعات
function saveData(data) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

// صفحه اصلی
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// صفحه محصولات
app.get("/products", (req, res) => {
  res.sendFile(path.join(__dirname, "products.html"));
});

// دریافت محصولات
app.get("/api/products", (req, res) => {
  const data = readData();
  res.json(data.products);
});

// ثبت سفارش
app.post("/api/orders", (req, res) => {
  const {
    customerName,
    phone,
    address,
    items
  } = req.body;

  if (
    typeof customerName !== "string" ||
    !customerName.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof address !== "string" ||
    !address.trim() ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      message: "اطلاعات سفارش کامل نیست."
    });
  }

  const data = readData();
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const productId = Number(item.productId ?? item.id);
    const quantity = Number(item.quantity);

    const product = data.products.find(
      p => Number(p.id) === productId
    );

    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 50
    ) {
      return res.status(400).json({
        message: "اطلاعات محصول یا تعداد آن معتبر نیست."
      });
    }

    total += Number(product.price) * quantity;

    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity
    });
  }

  const order = {
    id: Date.now(),
    customerName: customerName.trim(),
    phone: phone.trim(),
    address: address.trim(),
    items: orderItems,
    total,
    date: new Date().toISOString(),
    status: "در انتظار بررسی"
  };

  data.orders.push(order);
  saveData(data);

  res.status(201).json({
    message: "سفارش شما با موفقیت ثبت شد.",
    orderId: order.id,
    total: total
  });
});

// دریافت سفارش‌ها
app.get("/api/orders", (req, res) => {
  const data = readData();
  res.json(data.orders);
});

// ثبت پیام تماس
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;
if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== "string" ||
    !message.trim()
  ) {
    return res.status(400).json({
      message: "اطلاعات پیام معتبر نیست."
    });
  }

  const data = readData();

  data.messages.push({
    id: Date.now(),
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    date: new Date().toISOString()
  });

  saveData(data);

  res.status(201).json({
    message: "پیام شما دریافت شد."
  });
});

// مدیریت خطاها
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "خطای داخلی سرور رخ داده است."
  });
});

// اجرای سرور
app.listen(PORT, () => {
console.log("Shapeg Store is running on http://localhost:" + PORT);
});