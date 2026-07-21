const storageKey = 'royal-taste-menu';

const defaultMenu = [
  { id: 'idly', name: 'Idly', price: 30, description: 'Soft steamed rice cakes served hot.', emoji: '🍽️' },
  { id: 'poori', name: 'Poori', price: 45, description: 'Crispy deep-fried bread with curry.', emoji: '🥟' },
  { id: 'dosa', name: 'Dosa', price: 60, description: 'Golden crispy dosa with chutney.', emoji: '🥞' },
  { id: 'vada', name: 'Vada', price: 25, description: 'Spicy and crunchy lentil fritter.', emoji: '🧆' },
  { id: 'pazhampoori', name: 'Pazhampoori', price: 40, description: 'Sweet banana fritters with spice.', emoji: '🍌' },
  { id: 'coffee', name: 'Coffee', price: 25, description: 'Fresh hot filter coffee.', emoji: '☕' }
];

const state = {
  menu: loadMenu(),
  cart: []
};

const menuItemsEl = document.getElementById('menuItems');
const cartItemsEl = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const totalEl = document.getElementById('total');
const menuForm = document.getElementById('menuForm');
const adminItemsEl = document.getElementById('adminItems');
const itemIdInput = document.getElementById('itemId');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const descriptionInput = document.getElementById('description');
const cancelEditBtn = document.getElementById('cancelEdit');
const payButton = document.getElementById('payButton');
const qrModal = document.getElementById('qrModal');
const closeModal = document.getElementById('closeModal');
const qrCodeEl = document.getElementById('qrCode');
const payAmountEl = document.getElementById('payAmount');

function loadMenu() {
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : defaultMenu;
}

function saveMenu() {
  localStorage.setItem(storageKey, JSON.stringify(state.menu));
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function buildImageDataUri(name, emoji) {
  const safeName = name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" rx="28" fill="#fff2de"/>
      <rect x="20" y="20" width="560" height="410" rx="24" fill="#ffe0b2"/>
      <circle cx="300" cy="220" r="130" fill="#ffbb6a"/>
      <text x="300" y="220" text-anchor="middle" font-size="96" dominant-baseline="middle">${emoji}</text>
      <text x="300" y="360" text-anchor="middle" font-size="34" font-family="Segoe UI, sans-serif" fill="#7b3f00">${safeName}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderMenu() {
  menuItemsEl.innerHTML = '';
  state.menu.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'menu-card';
    card.innerHTML = `
      <img class="menu-img" src="${buildImageDataUri(item.name, item.emoji)}" alt="${item.name}" />
      <div class="card-body">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="price-row">
          <span class="price">₹${item.price}</span>
          <button class="primary-btn add-btn" data-id="${item.id}">Add to Bill</button>
        </div>
      </div>
    `;
    menuItemsEl.appendChild(card);
  });
}

function renderCart() {
  if (state.cart.length === 0) {
    cartItemsEl.innerHTML = '<div class="empty-state">The bill is empty. Tap any menu item to add it.</div>';
    subtotalEl.textContent = '₹0';
    totalEl.textContent = '₹0';
    payButton.disabled = true;
    return;
  }

  payButton.disabled = false;
  cartItemsEl.innerHTML = '';
  state.cart.forEach((entry) => {
    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <div class="cart-left">
        <strong>${entry.name}</strong>
        <span>₹${entry.price} each</span>
        <div class="qty-control">
          <button class="qty-btn" data-action="decrease" data-id="${entry.id}">−</button>
          <span>${entry.qty}</span>
          <button class="qty-btn" data-action="increase" data-id="${entry.id}">+</button>
        </div>
      </div>
      <div class="cart-left">
        <strong>₹${entry.price * entry.qty}</strong>
        <button class="secondary-btn" data-action="remove" data-id="${entry.id}">Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(item);
  });

  const total = state.cart.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
  subtotalEl.textContent = `₹${total}`;
  totalEl.textContent = `₹${total}`;
}

function addToCart(itemId) {
  const item = state.menu.find((entry) => entry.id === itemId);
  if (!item) return;
  const existing = state.cart.find((entry) => entry.id === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ ...item, qty: 1 });
  }
  renderCart();
}

function updateCart(itemId, action) {
  const entry = state.cart.find((item) => item.id === itemId);
  if (!entry) return;
  if (action === 'increase') {
    entry.qty += 1;
  } else if (action === 'decrease') {
    entry.qty -= 1;
    if (entry.qty <= 0) {
      state.cart = state.cart.filter((item) => item.id !== itemId);
    }
  } else if (action === 'remove') {
    state.cart = state.cart.filter((item) => item.id !== itemId);
  }
  renderCart();
}

function renderAdminItems() {
  adminItemsEl.innerHTML = '';
  if (state.menu.length === 0) {
    adminItemsEl.innerHTML = '<div class="empty-state">No menu items yet.</div>';
    return;
  }

  state.menu.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'admin-item';
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <div>${item.description}</div>
      </div>
      <div class="admin-actions">
        <button class="secondary-btn" data-action="edit" data-id="${item.id}">Edit</button>
        <button class="secondary-btn" data-action="delete" data-id="${item.id}">Delete</button>
      </div>
    `;
    adminItemsEl.appendChild(row);
  });
}

function resetForm() {
  menuForm.reset();
  itemIdInput.value = '';
}

function handleSubmit(event) {
  event.preventDefault();
  const id = itemIdInput.value;
  const payload = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    description: descriptionInput.value.trim(),
    emoji: '🍴'
  };

  if (!payload.name || !payload.description || Number.isNaN(payload.price)) {
    return;
  }

  if (id) {
    const existing = state.menu.find((item) => item.id === id);
    if (existing) {
      existing.name = payload.name;
      existing.price = payload.price;
      existing.description = payload.description;
      existing.emoji = existing.emoji || '🍴';
    }
  } else {
    const baseName = payload.name;
    state.menu.push({
      id: slugify(baseName),
      name: baseName,
      price: payload.price,
      description: payload.description,
      emoji: '🍴'
    });
  }

  saveMenu();
  render();
  resetForm();
}

function handleAdminAction(target) {
  const action = target.dataset.action;
  const itemId = target.dataset.id;
  if (!itemId) return;

  if (action === 'delete') {
    state.menu = state.menu.filter((item) => item.id !== itemId);
    state.cart = state.cart.filter((item) => item.id !== itemId);
    saveMenu();
    render();
  } else if (action === 'edit') {
    const item = state.menu.find((entry) => entry.id === itemId);
    if (!item) return;
    itemIdInput.value = item.id;
    nameInput.value = item.name;
    priceInput.value = item.price;
    descriptionInput.value = item.description;
    nameInput.focus();
  }
}

function openQrModal() {
  if (state.cart.length === 0) return;
  const total = state.cart.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
  payAmountEl.textContent = `Amount: ₹${total}`;
  qrCodeEl.innerHTML = buildQrMarkup(total);
  qrModal.classList.remove('hidden');
  qrModal.setAttribute('aria-hidden', 'false');
}

function closeQrModal() {
  qrModal.classList.add('hidden');
  qrModal.setAttribute('aria-hidden', 'true');
}

function buildQrMarkup(total) {
  const patterns = [
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
  ];

  const size = 20;
  const cells = patterns.flatMap((row) => row.map((cell) => cell ? '<rect width="1" height="1" fill="#111"/>' : '<rect width="1" height="1" fill="#fff"/>')).join('');

  return `
    <svg width="220" height="220" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
      <rect width="12" height="12" fill="#fff"/>
      <g transform="translate(1,1)">${cells}</g>
      <text x="6" y="11.2" text-anchor="middle" font-size="0.9" font-family="Segoe UI, sans-serif" fill="#7b3f00">₹${total}</text>
    </svg>
  `;
}

function render() {
  renderMenu();
  renderCart();
  renderAdminItems();
}

menuItemsEl.addEventListener('click', (event) => {
  const button = event.target.closest('.add-btn');
  if (!button) return;
  addToCart(button.dataset.id);
});

cartItemsEl.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  updateCart(button.dataset.id, button.dataset.action);
});

adminItemsEl.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  handleAdminAction(button);
});

menuForm.addEventListener('submit', handleSubmit);
cancelEditBtn.addEventListener('click', () => {
  resetForm();
});
payButton.addEventListener('click', openQrModal);
closeModal.addEventListener('click', closeQrModal);
qrModal.addEventListener('click', (event) => {
  if (event.target === qrModal) closeQrModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeQrModal();
});

render();
