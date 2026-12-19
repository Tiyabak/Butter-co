"use strict";

/* =====================================================
   OWNER INFORMATION: change these when you hand over 
   ===================================================== */
const CONFIG = {
  contacts: [
    { label: "WhatsApp 1", number: "923218560674" },
    { label: "WhatsApp 2", number: "923410521700" }
  ],
  // Country code + number, NO + or spaces or leading 0. Example: 03001234567
  minOrder: 500,
  currency: "Rs."
};

/* 4 menu items */
const PRODUCTS = [
  {
    id: "classic_chocolate", image: "images/classic_chocolate.webp.jpg", name: "Classic Chocolate", tag: "Timeless Favorite", accent: "🍫",
    desc: "Golden, soft-centered cookies loaded with chocolate chips.",
    sizes: [{label: "1 piece", price: 200}, {label: "Pack of 2", price: 380}, {label: "Pack of 3", price: 560}, {label: "Pack of 4", price: 740}, {label: "Box of 6", price: 980}]
  },
  {
    id: "chocolate_filled", image: "images/chocolate_filled.webp.jpg", name: "Chocolate Filled", tag: "Rich & Dreamy", accent: "🤎",
    desc: "Rich cocoa dough with melty chocolate chunks inside.",
    sizes: [{label: "1 piece", price: 230}, {label: "Pack of 2", price: 440}, {label: "Pack of 3", price: 675}, {label: "Pack of 4", price: 890}, {label: "Box of 6", price: 1180}]
  },
  {
    id: "double_chocolate", image: "images/double_chocolate.webp.jpg", name: "Double Chocolate", tag: "Chocolate lovers", accent: "🤎",
    desc: "Rich, deep chocolate cookie base made specially for true choco lovers.",
    sizes: [{label: "1 piece", price: 250}, {label: "Pack of 2", price: 480}, {label: "Pack of 3", price: 730}, {label: "Pack of 4", price: 970}, {label: "Box of 6", price: 1280}]
  },
  {
    id: "cookies_cream_filled", image: "images/cookies_cream_filled.webp.jpg", name: "Cookies & Cream Filled", tag: "New", accent: "🍪",
    desc: "Oreo chunks on top and a smooth, creamy filling inside.",
    sizes: [{label: "1 piece", price: 280}, {label: "Pack of 2", price: 540}, {label: "Pack of 3", price: 780}, {label: "Pack of 4", price: 1020}, {label: "Box of 6", price: 1480}] 
  },
];
/* ===================================================== */

const $ = id => document.getElementById(id);
const money = n => CONFIG.currency + " " + n.toLocaleString("en-PK");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Set button labels from CONFIG */
if (CONFIG.contacts[0]) $("sendBtn1Label").textContent = CONFIG.contacts[0].label;
if (CONFIG.contacts[1]) $("sendBtn2Label").textContent = CONFIG.contacts[1].label;

/* ---------- Floating emoji cookies in the background ---------- */
(function floatingEmoji() {
  if (reduceMotion) return;
  const sky = $("sky");
  if (!sky) return;
  const pool = ["🍪", "🍪", "🍪", "🍫", "🍪", "🍪", "🍪", "🧈", "🍪", "🍪", "🍪", "🍫", "🍪", "🍪", "🍪", "🧈"];
  const phone = innerWidth < 700;
  const total = phone ? 12 : 22;
  for (let i = 0; i < total; i++) {
    const f = document.createElement("span");
    f.className = "fe";
    f.textContent = pool[i % pool.length];
    f.setAttribute("aria-hidden", "true");
    const size = (phone ? 22 : 26) + Math.random() * (phone ? 26 : 44);
    f.style.cssText =
      "left:" + (Math.random() * 94) + "vw;font-size:" + size.toFixed(0) + "px;" +
      "--sx:" + ((Math.random() - .5) * 140).toFixed(0) + "px;" +
      "--rot:" + ((Math.random() - .5) * 360).toFixed(0) + "deg;" +
      "--o:" + (.4 + Math.random() * .4).toFixed(2) + ";" +
      "animation-duration:" + (16 + Math.random() * 18).toFixed(1) + "s;" +
      "animation-delay:-" + (Math.random() * 30).toFixed(1) + "s";
    sky.appendChild(f);
  }
})();

/* ---------- Cart state ---------- */
let cart = [];
let freshKey = null;
const selected = {};

try {
  const saved = JSON.parse(localStorage.getItem("butterco_cart") || "[]");
  cart = saved.filter(i => PRODUCTS.some(p => p.id === i.pid && Number.isInteger(i.si) && p.sizes[i.si]) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 50)
              .map(i => ({pid: i.pid, si: i.si, qty: i.qty}));
} catch (e) { cart = []; }

function persist() { try { localStorage.setItem("butterco_cart", JSON.stringify(cart)); } catch (e) {} }

const subtotal = () => cart.reduce((s, i) => {
  const p = PRODUCTS.find(x => x.id === i.pid);
  return s + p.sizes[i.si].price * i.qty;
}, 0);

/* ---------- Helpers ---------- */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function restart(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

/* ---------- Render menu ---------- */
function renderMenu() {
  const grid = $("grid");
  PRODUCTS.forEach(p => {
    selected[p.id] = 0;
    const card = el("article", "card glass rv");

    const art = el("div", "card-art");
    function showEmoji() {
      art.textContent = "";
      art.setAttribute("aria-hidden", "true");
      art.append(el("span", "big", "🍪"), el("span", "acc", p.accent));
    }
    if (p.image) {
      const img = el("img", "photo");
      img.src = p.image; img.alt = p.name; img.loading = "lazy";
      img.addEventListener("error", showEmoji);
      art.appendChild(img);
    } else showEmoji();

    card.append(art, el("span", "tag", p.tag), el("h3", "", p.name), el("p", "d", p.desc), el("div", "lbl", "Choose pack"));

    const sizes = el("div", "sizes"); sizes.setAttribute("role", "radiogroup");
    const price = el("div", "price", money(p.sizes[0].price));

    p.sizes.forEach((s, idx) => {
      const b = el("button", "size" + (idx === 0 ? " on" : ""));
      b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", idx === 0);
      b.append(document.createTextNode(s.label), el("small", "", money(s.price)));
      b.addEventListener("click", () => {
        selected[p.id] = idx;
        sizes.querySelectorAll(".size").forEach((x, j) => { x.classList.toggle("on", j === idx); x.setAttribute("aria-checked", j === idx); });
        price.textContent = money(s.price);
        restart(price, "tick");
      });
      sizes.appendChild(b);
    });

    const add = el("button", "add", "Add to cart"); add.type = "button";
    let addTimer;
    add.addEventListener("click", () => {
      addToCart(p.id, selected[p.id]);
      add.textContent = "Added ✓"; restart(add, "done");
      clearTimeout(addTimer);
      addTimer = setTimeout(() => { add.textContent = "Add to cart"; add.classList.remove("done"); }, 1300);
    });

    const foot = el("div", "card-foot"); foot.append(price, add);
    card.append(sizes, foot);

    if (finePointer && !reduceMotion) {
      card.addEventListener("pointermove", ev => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        card.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
      });
    }

    grid.appendChild(card);
  });
}

function addToCart(pid, si) {
  const found = cart.find(i => i.pid === pid && i.si === si);
  if (found) { if (found.qty < 50) found.qty++; } else cart.push({pid, si, qty: 1});
  freshKey = pid + ":" + si;
  persist(); renderCart();
  const p = PRODUCTS.find(x => x.id === pid);
  toast(p.name + " (" + p.sizes[si].label + ") added 🍪");
  restart($("cartBtn"), "bump");
}

function changeQty(idx, d) {
  cart[idx].qty += d;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  else if (cart[idx].qty > 50) cart[idx].qty = 50;
  persist(); renderCart();
}

function renderCart() {
  const box = $("items"); box.textContent = "";
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const badge = $("badge");
  badge.textContent = count;
  badge.classList.toggle("has-items", count > 0);

  if (!cart.length) box.appendChild(el("p", "empty", "Your cart is empty. Add some cookies! 🍪"));

  cart.forEach((it, idx) => {
    const p = PRODUCTS.find(x => x.id === it.pid), s = p.sizes[it.si];
    const row = el("div", "line" + (freshKey === it.pid + ":" + it.si ? " fresh" : ""));
    const info = el("div", "info"); info.append(el("h4", "", p.name), el("small", "", s.label + " · " + money(s.price)));
    const q = el("div", "qty");
    const minus = el("button", "", "−"); minus.type = "button"; minus.setAttribute("aria-label", "Decrease quantity");
    const plus = el("button", "", "+"); plus.type = "button"; plus.setAttribute("aria-label", "Increase quantity");
    minus.addEventListener("click", () => changeQty(idx, -1));
    plus.addEventListener("click", () => changeQty(idx, 1));
    q.append(minus, el("span", "", String(it.qty)), plus);
    row.append(info, q, el("div", "lp", money(s.price * it.qty)));
    box.appendChild(row);
  });
  freshKey = null;

  const sub = subtotal();
  $("sub").textContent = money(sub);
  $("tot").textContent = money(sub);

  const left = CONFIG.minOrder - sub;
  $("progBar").style.width = Math.min(100, (sub / CONFIG.minOrder) * 100) + "%";
  $("progText").textContent = left > 0
    ? "Add " + money(left) + " more to reach the minimum order of " + money(CONFIG.minOrder)
    : "🎉 Minimum order reached. You're ready to order!";

  const isDisabled = left > 0 || !cart.length;
  $("sendBtn1").disabled = isDisabled;
  $("sendBtn2").disabled = isDisabled;
}

/* ---------- Drawer ---------- */
let lastFocus = null;
function openCart() {
  lastFocus = document.activeElement;
  $("drawer").classList.add("open"); $("overlay").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $("drawer").inert = false;
  $("closeCart").focus();
}
function closeCart() {
  $("drawer").classList.remove("open"); $("overlay").classList.remove("open");
  $("drawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
  $("drawer").inert = true;
}
$("cartBtn").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });
$("clearBtn").addEventListener("click", () => { cart = []; persist(); renderCart(); toast("Cart cleared"); });

/* ---------- Checkout ---------- */
function cleanPhone(raw) {
  const n = raw.replace(/[\s\-()]/g, "");
  if (/^\+?92\d{10}$/.test(n)) return "0" + n.replace(/^\+?92/, "");
  if (/^03\d{9}$/.test(n)) return n;
  return null;
}
function oneLine(s) { return s.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim(); }

function mark(inputId, errId, bad) {
  const input = $(inputId);
  input.classList.remove("bad");
  if (bad) { void input.offsetWidth; input.classList.add("bad"); }
  $(errId).style.display = bad ? "block" : "none";
  return !bad;
}
function clearFieldError(inputId, errId) {
  $(inputId).classList.remove("bad");
  $(errId).style.display = "none";
}

function submitWhatsAppOrder(contactIndex) {
  if (subtotal() < CONFIG.minOrder || !cart.length) return;
  const contact = CONFIG.contacts[contactIndex];
  if (!contact) return;

  const name = oneLine($("fName").value);
  const phone = cleanPhone($("fPhone").value);
  const addr = oneLine($("fAddr").value);
  const note = oneLine($("fNote").value);
  const payInput = document.querySelector('input[name="pay"]:checked');
  const pay = payInput ? payInput.value : "Cash on Delivery";

  const ok1 = mark("fName", "eName", name.length < 2);
  const ok2 = mark("fPhone", "ePhone", !phone);
  const ok3 = mark("fAddr", "eAddr", addr.length < 5);
  if (!(ok1 && ok2 && ok3)) return;

  let msg = "New Order: Butter & Co.\n\n";
  cart.forEach((it, i) => {
    const p = PRODUCTS.find(x => x.id === it.pid), s = p.sizes[it.si];
    msg += (i + 1) + ". " + p.name + " (" + s.label + ") x" + it.qty + " = " + money(s.price * it.qty) + "\n";
  });
  msg += "\n*Subtotal:* " + money(subtotal()) + "\n*Delivery:* To be confirmed\n\n";
  msg += "*Name:* " + name + "\n*Phone:* " + phone + "\n*Address:* " + addr + "\n*Payment:* " + pay + "\n";
  if (note) msg += "*Notes:* " + note + "\n";

  const url = "https://wa.me/" + contact.number + "?text=" + encodeURIComponent(msg);
  const w = window.open(url, "_blank", "noopener,noreferrer");
  if (!w) location.href = url;
  toast("Opening " + contact.label + "... press Send to place your order 💛");
}

$("sendBtn1").addEventListener("click", () => submitWhatsAppOrder(0));
$("sendBtn2").addEventListener("click", () => submitWhatsAppOrder(1));
$("form").addEventListener("submit", e => {
  e.preventDefault();
  submitWhatsAppOrder(0);
});

[["fName", "eName"], ["fPhone", "ePhone"], ["fAddr", "eAddr"]].forEach(([id, errId]) => {
  $(id).addEventListener("input", () => clearFieldError(id, errId));
});

/* ---------- Toast + misc ---------- */
let tt;
function toast(m) {
  const t = $("toast"); t.textContent = m; t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600);
}

$("faqMin").textContent = "The minimum order is " + money(CONFIG.minOrder) + " (before delivery charges).";
$("yr").textContent = new Date().getFullYear();

const header = document.querySelector("header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
addEventListener("scroll", onScroll, {passive: true});
onScroll();

/* ---------- Scroll reveal ---------- */
renderMenu();
renderCart();

const revealEls = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const t = en.target;
    t.classList.add("in");
    io.unobserve(t);
    setTimeout(() => { t.style.transitionDelay = ""; }, 1500);
  }), {threshold: .12});
  revealEls.forEach(n => {
    const sibs = Array.from(n.parentElement.children).filter(c => c.classList.contains("rv"));
    n.style.transitionDelay = Math.min(sibs.indexOf(n), 5) * 90 + "ms";
    io.observe(n);
  });
} else {
  revealEls.forEach(n => n.classList.add("in"));
}