const sessionId =
  localStorage.getItem("bazaarbloom_session") || crypto.randomUUID();
localStorage.setItem("bazaarbloom_session", sessionId);

const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartSubtotal = document.querySelector("#cartSubtotal");
const cartCount = document.querySelector("#cartCount");
const cartMessage = document.querySelector("#cartMessage");
const checkoutButton = document.querySelector("#checkoutButton");

const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload;
}

async function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const params = new URLSearchParams({ search: searchTerm, category: selectedCategory });
  const { products } = await api(`/api/products?${params.toString()}`);

  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <div class="product-info">
            <div class="product-meta">
              <span>${product.tag}</span>
              <span>${product.stock} in stock</span>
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

  if (!products.length) {
    productGrid.innerHTML = '<p class="empty-state">No products match your search.</p>';
  }
}

function renderCart(cart) {
  cartCount.textContent = cart.count;
  cartSubtotal.textContent = formatPrice(cart.subtotal);
  checkoutButton.disabled = cart.items.length === 0;

  cartItems.innerHTML = cart.items.length
    ? cart.items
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

async function loadCart() {
  const cart = await api(`/api/cart/${sessionId}`);
  renderCart(cart);
}

async function addToCart(productId) {
  const cart = await api(`/api/cart/${sessionId}/items`, {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
  cartMessage.textContent = "";
  renderCart(cart);
  openCart();
}

async function removeFromCart(productId) {
  const cart = await api(`/api/cart/${sessionId}/items/${productId}`, {
    method: "DELETE",
  });
  renderCart(cart);
}

async function checkout() {
  const result = await api("/api/orders", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  });
  renderCart(result.cart);
  cartMessage.textContent = `Order confirmed: ${result.order.id.slice(0, 8).toUpperCase()}`;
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

searchInput.addEventListener("input", () => renderProducts().catch(showError));
categoryFilter.addEventListener("change", () => renderProducts().catch(showError));
document.querySelector("#openCart").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
checkoutButton.addEventListener("click", () => checkout().catch(showError));
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

function showError(error) {
  cartMessage.textContent = error.message;
}

renderProducts().catch(showError);
loadCart().catch(showError);
