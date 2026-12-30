let products = [];
let cart = JSON.parse(localStorage.getItem("shapegCart") || "[]");

const API = "/api";

const money = number =>
  Number(number).toLocaleString("fa-IR") + " تومان";

function saveCart() {
  localStorage.setItem("shapegCart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = document.getElementById("cartCount");
  if (count) {
    count.textContent = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );
  }
}

async function loadProducts() {
  try {
    const response = await fetch(API + "/products");
    if (!response.ok) throw new Error("خطا در دریافت محصولات");

    products = await response.json();

    renderProducts(
      "featuredProducts",
      products.slice(0, 3)
    );

    renderProducts("allProducts", products);

  } catch (error) {
    document.querySelectorAll(
      "#featuredProducts, #allProducts"
    ).forEach(element => {
      element.textContent = "دریافت محصولات با خطا مواجه شد.";
    });
  }
}

function renderProducts(containerId, list) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  if (!list.length) {
    container.textContent = "محصولی پیدا نشد.";
    return;
  }

  list.forEach(product => {
    const card = document.createElement("article");
    card.className = "product";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.onerror = () => {
      img.style.display = "none";
    };

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = money(product.price);

    const button = document.createElement("button");
    button.className = "add-cart";
    button.textContent = "افزودن به سبد خرید";
    button.addEventListener("click", () => addToCart(product.id));

    card.append(img, name, description, price, button);
    container.appendChild(card);
  });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  alert("محصول به سبد خرید اضافه شد 💗");
}

function showCart() {
  const modal = document.getElementById("cartModal");
  const items = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  if (!modal) return;
if (!items) return;
if (!totalElement) return;


  modal.classList.add("show");
  items.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    items.textContent = "سبد خرید شما خالی است.";
  }

  cart.forEach(item => {
    total += item.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    const info = document.createElement("span");
    info.textContent = item.name + " × " + item.quantity + " - " + money(item.price * item.quantity);
      

    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.textContent = "حذف";

    remove.addEventListener("click", () => {
      cart = cart.filter(product => product.id !== item.id);
      saveCart();
      showCart();
    });

    row.append(info, remove);
    items.appendChild(row);
  });

  totalElement.textContent = "مجموع: " + money(total);

  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    orderForm.style.display = cart.length ? "flex" : "none";
  }
}

function setupCart() {
  updateCartCount();

  const cartButton = document.getElementById("cartBtn");
  const closeButton = document.getElementById("closeCart");
  const modal = document.getElementById("cartModal");

  if (cartButton) {
    cartButton.addEventListener("click", showCart);
  }
if (closeButton) {
    closeButton.addEventListener("click", () => {
      modal.classList.remove("show");
    });
  }

  if (modal) {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        modal.classList.remove("show");
      }
    });
  }
}

async function setupOrder() {
  const form = document.getElementById("orderForm");
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("سبد خرید خالی است.");
      return;
    }

    const result = document.getElementById("orderResult");
    const data = Object.fromEntries(new FormData(form));

    const order = {
      customerName: data.customerName,
      phone: data.phone,
      address: data.address,
      items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }))
    };

    try {
      const response = await fetch(API + "/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });

      const resultData = await response.json();

      if (!response.ok) {
        throw new Error(resultData.message);
      }

      result.textContent =
        "سفارش شما با شماره " + resultData.orderId +
        " با موفقیت ثبت شد 💗";

      cart = [];
      saveCart();
      form.reset();
      showCart();

    } catch (error) {
      result.textContent = error.message || "خطا در ثبت سفارش.";
    }
  });
}

function setupContact() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const result = document.getElementById("contactResult");
    const data = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch(API + "/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const responseData = await response.json();

      if (!response.ok) throw new Error(responseData.message);

      result.textContent = "پیام شما با موفقیت ارسال شد 💗";
      form.reset();

    } catch (error) {
      result.textContent = error.message || "ارسال پیام ناموفق بود.";
    }
  });
}

function setupSearch() {
  const search = document.getElementById("searchInput");
  if (!search) return;

  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();

    const filtered = products.filter(product =>
      product.name.toLowerCase().includes(query)
    );

    renderProducts("allProducts", filtered);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupCart();
  setupOrder();
  setupContact();
  setupSearch();
  loadProducts();
});