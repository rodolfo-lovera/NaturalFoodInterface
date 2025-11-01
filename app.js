// Products Data
const products = [
  {
    id: 1,
    name: "Abacate Orgânico",
    category: "Frutas",
    price: 8.90,
    image: "🥑",
    description: "Abacate fresco importado, rico em gorduras saudáveis",
    rating: 4.8
  },
  {
    id: 2,
    name: "Brócolis Fresco",
    category: "Vegetais",
    price: 4.50,
    image: "🥦",
    description: "Brócolis organicamente cultivado, entrega fresca",
    rating: 4.7
  },
  {
    id: 3,
    name: "Chá Verde Premium",
    category: "Bebidas",
    price: 12.50,
    image: "🍵",
    description: "Chá verde de qualidade premium, melhora energia",
    rating: 4.9
  },
  {
    id: 4,
    name: "Suplemento Ômega 3",
    category: "Suplementos",
    price: 45.00,
    image: "💊",
    description: "Ômega 3 de fonte marinha, 60 cápsulas",
    rating: 4.6
  },
  {
    id: 5,
    name: "Suco Natural Detox",
    category: "Bebidas",
    price: 9.90,
    image: "🥤",
    description: "Suco natural com frutas e vegetais, congelado",
    rating: 4.5
  },
  {
    id: 6,
    name: "Mel Puro",
    category: "Alimentos",
    price: 15.00,
    image: "🍯",
    description: "Mel puro da região do cerrado, sem aditivos",
    rating: 4.8
  },
  {
    id: 7,
    name: "Banana Orgânica",
    category: "Frutas",
    price: 3.50,
    image: "🍌",
    description: "Banana fresca, cultivada organicamente",
    rating: 4.4
  },
  {
    id: 8,
    name: "Cenoura Fresca",
    category: "Vegetais",
    price: 2.90,
    image: "🥕",
    description: "Cenoura fresca do dia, entrega garantida",
    rating: 4.3
  }
];

// State Management (using variables instead of localStorage)
let cart = [];
let currentPage = 'home';
let currentCategory = 'all';
let selectedProduct = null;
let appliedCoupon = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartCount();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  // Navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const category = e.target.dataset.category;
      if (category === 'all') {
        navigateTo('home');
      } else {
        showCategory(category);
      }
    });
  });

  // Cart Button
  document.getElementById('cartButton').addEventListener('click', () => {
    navigateTo('cart');
  });

  // Modal Close
  document.getElementById('closeModal').addEventListener('click', closeModal);
  document.getElementById('productModal').addEventListener('click', (e) => {
    if (e.target.id === 'productModal') {
      closeModal();
    }
  });

  // Modal Quantity Controls
  document.getElementById('decreaseQty').addEventListener('click', () => {
    const input = document.getElementById('modalQuantity');
    if (input.value > 1) {
      input.value = parseInt(input.value) - 1;
    }
  });

  document.getElementById('increaseQty').addEventListener('click', () => {
    const input = document.getElementById('modalQuantity');
    input.value = parseInt(input.value) + 1;
  });

  // Add to Cart from Modal
  document.getElementById('addToCartModal').addEventListener('click', () => {
    if (selectedProduct) {
      const quantity = parseInt(document.getElementById('modalQuantity').value);
      addToCart(selectedProduct.id, quantity);
      closeModal();
    }
  });

  // Coupon
  document.getElementById('applyCouponBtn').addEventListener('click', applyCoupon);

  // Checkout
  document.getElementById('finalizeBtn').addEventListener('click', finalizeOrder);

  // Search
  document.getElementById('searchInput').addEventListener('input', handleSearch);
}

// Render Products
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = products.map(product => createProductCard(product)).join('');
  
  // Add click listeners to product cards
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('btn-add-cart')) {
        const productId = parseInt(card.dataset.productId);
        openProductModal(productId);
      }
    });
  });

  // Add click listeners to add cart buttons
  grid.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = parseInt(e.target.dataset.productId);
      addToCart(productId, 1);
    });
  });
}

// Create Product Card
function createProductCard(product) {
  return `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-image">${product.image}</div>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-rating">⭐ ${product.rating}</div>
      <div class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</div>
      <button class="btn-add-cart" data-product-id="${product.id}">Adicionar</button>
    </div>
  `;
}

// Open Product Modal
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  selectedProduct = product;

  document.getElementById('modalImage').textContent = product.image;
  document.getElementById('modalName').textContent = product.name;
  document.getElementById('modalRating').innerHTML = `⭐ ${product.rating}`;
  document.getElementById('modalDescription').textContent = product.description;
  document.getElementById('modalPrice').textContent = `R$ ${product.price.toFixed(2).replace('.', ',')}`;
  document.getElementById('modalQuantity').value = 1;

  document.getElementById('productModal').classList.add('active');
}

// Close Modal
function closeModal() {
  document.getElementById('productModal').classList.remove('active');
  selectedProduct = null;
}

// Add to Cart
function addToCart(productId, quantity) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity
    });
  }

  updateCartCount();
  // DELIBERATE PROBLEM: Very subtle feedback
  showToast('Item adicionado');
}

// Update Cart Count
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
}

// Show Toast
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// Navigate To Page
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  currentPage = page;

  switch(page) {
    case 'home':
      document.getElementById('homePage').classList.add('active');
      document.querySelector('[data-category="all"]').classList.add('active');
      renderProducts();
      break;
    case 'cart':
      document.getElementById('cartPage').classList.add('active');
      renderCart();
      break;
    case 'checkout':
      if (cart.length === 0) {
        navigateTo('cart');
        showToast('Carrinho vazio');
        return;
      }
      document.getElementById('checkoutPage').classList.add('active');
      renderCheckout();
      break;
    case 'success':
      document.getElementById('successPage').classList.add('active');
      break;
  }
}

// Show Category
function showCategory(category) {
  currentCategory = category;
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelector(`[data-category="${category}"]`).classList.add('active');
  
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('categoryPage').classList.add('active');
  
  let filteredProducts = products;
  
  if (category === 'Promoções') {
    // Show some products as "promotions"
    filteredProducts = products.slice(0, 4);
  } else {
    filteredProducts = products.filter(p => p.category === category);
  }
  
  document.getElementById('categoryTitle').textContent = category;
  
  const grid = document.getElementById('categoryProductsGrid');
  grid.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
  
  // Add click listeners
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('btn-add-cart')) {
        const productId = parseInt(card.dataset.productId);
        openProductModal(productId);
      }
    });
  });

  grid.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = parseInt(e.target.dataset.productId);
      addToCart(productId, 1);
    });
  });
}

// Render Cart
function renderCart() {
  const cartItemsContainer = document.getElementById('cartItems');
  const emptyCart = document.getElementById('emptyCart');
  const cartSummary = document.getElementById('cartSummary');

  if (cart.length === 0) {
    cartItemsContainer.style.display = 'none';
    emptyCart.style.display = 'block';
    cartSummary.style.display = 'none';
    return;
  }

  cartItemsContainer.style.display = 'block';
  emptyCart.style.display = 'none';
  cartSummary.style.display = 'block';

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item" data-item-id="${item.id}">
      <div class="cart-item-image">${item.image}</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
      </div>
      <div class="cart-item-total">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
      <button class="remove-item" onclick="removeFromCart(${item.id}">🗑️</button>
    </div>
  `).join('');

  updateCartTotals();
}

// Update Quantity
function updateQuantity(productId, change) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    renderCart();
    updateCartCount();
  }
}

// Remove from Cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
  updateCartCount();
}

// Update Cart Totals
function updateCartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;

  if (appliedCoupon) {
    discount = subtotal * 0.20; // 20% discount
  }

  const total = subtotal - discount;

  document.getElementById('cartSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  document.getElementById('cartTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  if (appliedCoupon) {
    document.getElementById('discountRow').style.display = 'flex';
    document.getElementById('cartDiscount').textContent = `- R$ ${discount.toFixed(2).replace('.', ',')}`;
  } else {
    document.getElementById('discountRow').style.display = 'none';
  }
}

// Apply Coupon
function applyCoupon() {
  const couponInput = document.getElementById('couponInput');
  const couponCode = couponInput.value.trim().toUpperCase();
  const messageEl = document.getElementById('couponMessage');

  if (couponCode === 'NATURAL20') {
    appliedCoupon = couponCode;
    messageEl.textContent = 'Cupom aplicado! 20% de desconto';
    messageEl.className = 'coupon-message success';
    updateCartTotals();
  } else if (couponCode === '') {
    messageEl.textContent = 'Digite um cupom';
    messageEl.className = 'coupon-message error';
  } else {
    messageEl.textContent = 'Cupom inválido';
    messageEl.className = 'coupon-message error';
  }
}

// Render Checkout
function renderCheckout() {
  const checkoutItemsContainer = document.getElementById('checkoutItems');
  
  checkoutItemsContainer.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <div>
        <div class="checkout-item-name">${item.name}</div>
        <div class="checkout-item-qty">Qtd: ${item.quantity}</div>
      </div>
      <div class="checkout-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;

  if (appliedCoupon) {
    discount = subtotal * 0.20;
  }

  const total = subtotal - discount;

  document.getElementById('checkoutSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  document.getElementById('checkoutTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  if (appliedCoupon) {
    document.getElementById('checkoutDiscountRow').style.display = 'flex';
    document.getElementById('checkoutDiscount').textContent = `- R$ ${discount.toFixed(2).replace('.', ',')}`;
  } else {
    document.getElementById('checkoutDiscountRow').style.display = 'none';
  }
}

// Finalize Order
function finalizeOrder() {
  const email = document.getElementById('checkoutEmail').value;
  const address = document.getElementById('checkoutAddress').value;
  const number = document.getElementById('checkoutNumber').value;
  const city = document.getElementById('checkoutCity').value;

  if (!email || !address || !number || !city) {
    showToast('Preencha todos os campos');
    return;
  }

  // Clear cart
  cart = [];
  appliedCoupon = null;
  updateCartCount();

  // Show success page
  navigateTo('success');
}

// Handle Search
function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  
  if (searchTerm === '') {
    navigateTo('home');
    return;
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm) ||
    p.category.toLowerCase().includes(searchTerm)
  );

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('categoryPage').classList.add('active');
  
  document.getElementById('categoryTitle').textContent = 'Resultados da Busca';
  
  const grid = document.getElementById('categoryProductsGrid');
  
  if (filteredProducts.length === 0) {
    grid.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary);">Nenhum produto encontrado</p>';
    return;
  }
  
  grid.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
  
  // Add click listeners
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('btn-add-cart')) {
        const productId = parseInt(card.dataset.productId);
        openProductModal(productId);
      }
    });
  });

  grid.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = parseInt(e.target.dataset.productId);
      addToCart(productId, 1);
    });
  });
}