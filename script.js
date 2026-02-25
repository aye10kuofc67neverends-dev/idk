const STORAGE_KEY = "bean-boutique-cart";

const productCatalog = {
  espresso: { id: "espresso", name: "Classic Espresso", price: 4.5 },
  cappuccino: { id: "cappuccino", name: "Velvet Cappuccino", price: 5.5 },
  americano: { id: "americano", name: "Bold Americano", price: 4.8 },
  caramelCloud: { id: "caramelCloud", name: "Caramel Cloud Latte", price: 6.5 },
  mochaMuse: { id: "mochaMuse", name: "Mocha Muse", price: 6.8 },
  roseBrew: { id: "roseBrew", name: "Rose Cold Brew", price: 6.2 },
  ethiopianReserve: { id: "ethiopianReserve", name: "Ethiopian Reserve", price: 7.4 },
  sumatraNight: { id: "sumatraNight", name: "Sumatra Night Roast", price: 7.1 },
  colombianAmber: { id: "colombianAmber", name: "Colombian Amber", price: 6.9 },
  pastryBundle: { id: "pastryBundle", name: "Coffee + Pastry Bundle", price: 8.9 },
  duoDeal: { id: "duoDeal", name: "Two Signature Drinks", price: 11.5 },
  workshopPass: { id: "workshopPass", name: "Latte Art Workshop Pass", price: 15.0 }
};

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const product = productCatalog[productId];
  if (!product) return;

  const cart = loadCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = loadCart()
    .map((item) => (item.id === productId ? { ...item, qty: item.qty - 1 } : item))
    .filter((item) => item.qty > 0);
  saveCart(cart);
  renderCart();
}

function removeItemCompletely(productId) {
  const cart = loadCart().filter((item) => item.id !== productId);
  saveCart(cart);
  renderCart();
}

function clearCart() {
  saveCart([]);
  renderCart();
}

function updateCartBadge() {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;
  const count = loadCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = count;
}

function money(value) {
  return `$${value.toFixed(2)}`;
}

function renderCart() {
  const list = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!list || !totalEl) return;

  const cart = loadCart();
  if (cart.length === 0) {
    list.innerHTML = `<p class="small">Your cart is empty. Add something delicious from Coffee Selection or Offers.</p>`;
    totalEl.textContent = "$0.00";
    return;
  }

  list.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    total += item.price * item.qty;
    const wrapper = document.createElement("div");
    wrapper.className = "cart-item";
    wrapper.innerHTML = `
      <div>
        <h4>${item.name}</h4>
        <p class="small">${money(item.price)} each</p>
        <p class="small">Quantity: ${item.qty}</p>
      </div>
      <div class="actions">
        <button class="btn btn-secondary" data-action="minus" data-id="${item.id}">-1</button>
        <button class="btn btn-danger" data-action="remove" data-id="${item.id}">Remove</button>
      </div>
    `;
    list.appendChild(wrapper);
  });

  totalEl.textContent = money(total);
}

function setupButtons() {
  document.querySelectorAll("[data-add-product]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.addProduct);
      button.textContent = "Added ✓";
      setTimeout(() => {
        button.textContent = "Add to Cart";
      }, 1000);
    });
  });

  const cartRoot = document.getElementById("cartItems");
  if (cartRoot) {
    cartRoot.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.dataset.action === "minus") {
        removeFromCart(target.dataset.id);
      }
      if (target.dataset.action === "remove") {
        removeItemCompletely(target.dataset.id);
      }
    });
  }

  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearCart);
  }
}

function setActiveNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll(".nav a").forEach((link) => {
    if (link.dataset.page === page) {
      link.classList.add("active");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupButtons();
  setActiveNav();
  updateCartBadge();
  renderCart();
});
