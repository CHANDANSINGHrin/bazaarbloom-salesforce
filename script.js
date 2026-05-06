const products = [
  {
    id: 1,
    name: "Linen Lounge Throw",
    category: "home",
    tag: "Home",
    price: 48,
    image: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Walnut Desk Lamp",
    category: "home",
    tag: "Home",
    price: 76,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Noise Control Headset",
    category: "tech",
    tag: "Tech",
    price: 129,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Compact Work Keyboard",
    category: "tech",
    tag: "Tech",
    price: 94,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    name: "Everyday Canvas Tote",
    category: "style",
    tag: "Style",
    price: 38,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    name: "Minimal City Sneakers",
    category: "style",
    tag: "Style",
    price: 112,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
  },
];

const cart = new Map();
const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartSubtotal = document.querySelector("#cartSubtotal");
const cartCount = document.querySelector("#cartCount");

const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const visibleProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <div class="product-info">
            <div class="product-meta">
              <span>${product.tag}</span>
              <span>In stock</span>
            </div>
            <h3>${product.name}</h3>
            <div class="product-row">
              <strong>${formatPrice(product.price)}</strong>
              <button type="button" data-add="${product.id}">Add</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  if (!visibleProducts.length) {
    productGrid.innerHTML = '<p class="empty-state">No products match your search.</p>';
  }
}

function renderCart() {
  const entries = [...cart.values()];
  const subtotal = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = entries.reduce((sum, item) => sum + item.quantity, 0);

  cartCount.textContent = totalCount;
  cartSubtotal.textContent = formatPrice(subtotal);

  cartItems.innerHTML = entries.length
    ? entries
        .map(
          (item) => `
            <div class="cart-item">
              <img src="${item.image}" alt="${item.name}" />
              <div>
                <h3>${item.name}</h3>
                <p>${formatPrice(item.price)} x ${item.quantity}</p>
              </div>
              <button type="button" data-remove="${item.id}">Remove</button>
            </div>
          `
        )
        .join("")
    : "<p>Your cart is empty.</p>";
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  const existing = cart.get(productId);
  cart.set(productId, {
    ...product,
    quantity: existing ? existing.quantity + 1 : 1,
  });
  renderCart();
  openCart();
}

function removeFromCart(productId) {
  const existing = cart.get(productId);
  if (!existing) return;

  if (existing.quantity === 1) {
    cart.delete(productId);
  } else {
    cart.set(productId, { ...existing, quantity: existing.quantity - 1 });
  }

  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (button) removeFromCart(Number(button.dataset.remove));
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
document.querySelector("#openCart").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

renderProducts();
renderCart();
