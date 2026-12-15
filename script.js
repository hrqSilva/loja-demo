/* =====================================================
   CONFIGURAÇÃO DA LOJA: edite só este bloco para cada cliente
   ===================================================== */
const CONFIG = {
  storeName: "Modelo Moda",
  heroTitle: "Escolha suas peças e envie o pedido pelo WhatsApp",
  // Número com código do país e DDD, só dígitos. Ex.: 5511999999999
  whatsapp: "5511999999999",
  currency: "BRL"
};

const PRODUCTS = [
  { id: 1, name: "Camiseta Básica Algodão", category: "Camisetas", price: 59.9, color: "#e9defc", sizes: ["P", "M", "G", "GG"] },
  { id: 2, name: "Camiseta Oversized Estampada", category: "Camisetas", price: 79.9, color: "#d8f1ea", sizes: ["P", "M", "G"] },
  { id: 3, name: "Calça Jeans Reta", category: "Calças", price: 149.9, color: "#d6e4f7", sizes: ["38", "40", "42", "44"] },
  { id: 4, name: "Calça Alfaiataria", category: "Calças", price: 169.9, color: "#ece6dc", sizes: ["38", "40", "42", "44"] },
  { id: 5, name: "Vestido Midi Floral", category: "Vestidos", price: 189.9, color: "#fbe1e6", sizes: ["P", "M", "G"] },
  { id: 6, name: "Vestido Curto Linho", category: "Vestidos", price: 159.9, color: "#fdeccd", sizes: ["P", "M", "G"] },
  { id: 7, name: "Jaqueta Jeans", category: "Jaquetas", price: 219.9, color: "#cfdcf0", sizes: ["P", "M", "G", "GG"] },
  { id: 8, name: "Blusa de Tricô", category: "Blusas", price: 99.9, color: "#e4e0f8", sizes: ["P", "M", "G"] }
];

/* ===================== CÓDIGO ===================== */
const STORAGE_KEY = "carvalholabs_demo_cart_v1";
const $ = (sel) => document.querySelector(sel);

const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: CONFIG.currency });

let cart = loadCart();
let activeCategory = "Todos";
const selectedSize = {}; // id do produto -> tamanho escolhido

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}
function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* sem armazenamento: ignora */ }
}

function shirtSvg(color) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 14l-20 14 10 16 10-6v42h40V38l10 6 10-16L70 14c-4 8-12 12-20 12s-16-4-20-12z" fill="#fff" stroke="${color}" stroke-width="3" stroke-linejoin="round" opacity=".9"/></svg>`;
}

function renderFilters() {
  const cats = ["Todos", ...new Set(PRODUCTS.map((p) => p.category))];
  const box = $("#filters");
  box.innerHTML = "";
  cats.forEach((c) => {
    const b = document.createElement("button");
    b.className = "chip" + (c === activeCategory ? " is-active" : "");
    b.textContent = c;
    b.addEventListener("click", () => { activeCategory = c; renderFilters(); renderProducts(); });
    box.appendChild(b);
  });
}

function renderProducts() {
  const grid = $("#productGrid");
  grid.innerHTML = "";
  const list = PRODUCTS.filter((p) => activeCategory === "Todos" || p.category === activeCategory);
  $("#emptyMsg").hidden = list.length > 0;

  list.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card__img" style="background:${p.color}">${shirtSvg("#6d3fd9")}</div>
      <div class="card__body">
        <span class="card__cat">${p.category}</span>
        <h3 class="card__name">${p.name}</h3>
        <span class="card__price">${fmt.format(p.price)}</span>
        <div class="sizes" role="group" aria-label="Tamanho"></div>
        <button class="btn btn--primary">Adicionar ao carrinho</button>
      </div>`;

    const sizesBox = card.querySelector(".sizes");
    p.sizes.forEach((s) => {
      const b = document.createElement("button");
      b.className = "size" + (selectedSize[p.id] === s ? " is-active" : "");
      b.textContent = s;
      b.addEventListener("click", () => {
        selectedSize[p.id] = s;
        sizesBox.querySelectorAll(".size").forEach((x) => x.classList.toggle("is-active", x.textContent === s));
      });
      sizesBox.appendChild(b);
    });

    card.querySelector(".btn").addEventListener("click", () => {
      const size = selectedSize[p.id];
      if (!size) { toast("Escolha um tamanho antes de adicionar."); return; }
      addToCart(p, size);
    });
    grid.appendChild(card);
  });
}

function addToCart(product, size) {
  const found = cart.find((i) => i.id === product.id && i.size === size);
  if (found) found.qty += 1;
  else cart.push({ id: product.id, size, qty: 1 });
  saveCart();
  renderCart();
  toast(`${product.name} (${size}) adicionado.`);
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function productById(id) { return PRODUCTS.find((p) => p.id === id); }

function cartTotal() {
  return cart.reduce((sum, i) => {
    const p = productById(i.id);
    return p ? sum + p.price * i.qty : sum;
  }, 0);
}

function renderCart() {
  // remove itens de produtos que não existem mais no catálogo
  cart = cart.filter((i) => productById(i.id));
  const list = $("#cartList");
  list.innerHTML = "";

  cart.forEach((item, index) => {
    const p = productById(item.id);
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div>
        <div class="cart-item__name">${p.name}</div>
        <div class="cart-item__meta">Tamanho ${item.size}</div>
        <div class="qty">
          <button aria-label="Diminuir">−</button>
          <span>${item.qty}</span>
          <button aria-label="Aumentar">+</button>
        </div>
      </div>
      <div>
        <div class="cart-item__price">${fmt.format(p.price * item.qty)}</div>
        <button class="remove">Remover</button>
      </div>`;
    const [minus, plus] = li.querySelectorAll(".qty button");
    minus.addEventListener("click", () => changeQty(index, -1));
    plus.addEventListener("click", () => changeQty(index, 1));
    li.querySelector(".remove").addEventListener("click", () => removeItem(index));
    list.appendChild(li);
  });

  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = fmt.format(cartTotal());
  $("#cartEmpty").hidden = cart.length > 0;
  $("#sendOrder").disabled = cart.length === 0;
}

function buildMessage() {
  const name = $("#customerName").value.trim();
  const lines = [];
  lines.push(`Olá! Gostaria de fazer um pedido na ${CONFIG.storeName}:`);
  lines.push("");
  cart.forEach((i) => {
    const p = productById(i.id);
    lines.push(`• ${i.qty}x ${p.name} (tam. ${i.size}): ${fmt.format(p.price * i.qty)}`);
  });
  lines.push("");
  lines.push(`Total: ${fmt.format(cartTotal())}`);
  if (name) { lines.push(""); lines.push(`Nome: ${name}`); }
  return lines.join("\n");
}

function sendOrder() {
  if (cart.length === 0) return;
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildMessage())}`;
  window.open(url, "_blank", "noopener");
}

function openCart() {
  $("#drawer").classList.add("is-open");
  $("#drawer").setAttribute("aria-hidden", "false");
  $("#overlay").hidden = false;
}
function closeCart() {
  $("#drawer").classList.remove("is-open");
  $("#drawer").setAttribute("aria-hidden", "true");
  $("#overlay").hidden = true;
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-show"), 2200);
}

function init() {
  document.title = `${CONFIG.storeName} | Catálogo online`;
  $("#brandName").textContent = CONFIG.storeName;
  $("#heroTitle").textContent = CONFIG.heroTitle;

  $("#openCart").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
  $("#sendOrder").addEventListener("click", sendOrder);
  $("#clearCart").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });

  renderFilters();
  renderProducts();
  renderCart();
}
init();
