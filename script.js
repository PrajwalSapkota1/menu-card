// Menu data with 9 items and NPR prices
const menuItems = [
    {
        id: 1,
        name: "Nepalese Momo",
        description: "Steamed dumplings filled with seasoned meat or vegetables, served with special sauce",
        price: 280,
        image: "Nepalese-Momo.webp"
    },
    {
        id: 2,
        name: "Chicken Curry",
        description: "Traditional chicken curry with aromatic spices and rich gravy",
        price: 420,
        image: "chicken tikka.jpg"
    },
    {
        id: 3,
        name: "Newari Platter",
        description: "Authentic Newari cuisine with choila, bara, and seasonal sides",
        price: 380,
        image: "newari.jpg"
    },
    {
        id: 4,
        name: "Pork Ribs",
        description: "Slow-cooked pork ribs in Nepali spices, served with mint chutney",
        price: 520,
        image: "pork ribs.jpg"
    },
    {
        id: 5,
        name: "Mixed Thali",
        description: "Assorted vegetarian dishes served with rice and naan bread",
        price: 320,
        image: "veg thali.jpg"
    },
    {
        id: 6,
        name: "Chowmin",
        description: "Stir-fried noodles with vegetables and your choice of meat",
        price: 260,
        image: "chowmin.jpg"
    },
    {
        id: 7,
        name: "Chicken Masala",
        description: "Spicy chicken curry with tomatoes and traditional Nepali spices",
        price: 450,
        image: "chicken masala.jpg"
    },
    {
        id: 8,
        name: "Gundruk Achar",
        description: "Traditional fermented leafy green pickle, a Nepali specialty",
        price: 180,
        image: "Gundruk achar.webp"
    },
    {
        id: 9,
        name: "Sel Roti",
        description: "Traditional Nepali sweet rice bread, crispy on the outside",
        price: 120,
        image: "sel-roti.jpeg"
    }
];

// Cart state
let cart = [];
let isCartOpen = false;

// DOM Elements
const menuGrid = document.getElementById('menu-grid');
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const subtotalElement = document.getElementById('subtotal');
const serviceChargeElement = document.getElementById('service-charge');
const totalElement = document.getElementById('total');
const checkoutSidebar = document.getElementById('checkout-sidebar');
const successModal = document.getElementById('success-modal');
const messageModal = document.getElementById('message-modal');
const messageModalText = document.getElementById('message-modal-text');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    renderMenu();
    updateCartUI();
});

// Render menu items
function renderMenu() {
    menuGrid.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
            <div class="item-image" style="background-image: url('${item.image}')"></div>
            <div class="item-content">
                <div class="item-header">
                    <div>
                        <h3 class="item-title">${item.name}</h3>
                        <p class="item-description">${item.description}</p>
                    </div>
                    <div class="item-price">Rs ${item.price}</div>
                </div>
                <div class="item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                        <span class="quantity-display" id="qty-${item.id}">0</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="add-to-cart" onclick="addToCart(${item.id})">
                        Add to Order
                    </button>
                </div>
            </div>
        `;
        menuGrid.appendChild(menuItem);
    });
}

// Update quantity controls
function updateQuantity(itemId, change) {
    const item = menuItems.find(i => i.id === itemId);
    const currentQtyElement = document.getElementById(`qty-${itemId}`);
    let currentQty = parseInt(currentQtyElement.textContent);
    
    const newQty = Math.max(0, currentQty + change);
    currentQtyElement.textContent = newQty;
}

// Add item to cart
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    const quantityElement = document.getElementById(`qty-${itemId}`);
    const quantity = parseInt(quantityElement.textContent);
    
    if (quantity <= 0) {
        showMessageModal('Update quantity');
        return;
    }
    
    // Check if item already exists in cart
    const existingItem = cart.find(cartItem => cartItem.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: quantity
        });
    }
    
    // Reset quantity display
    quantityElement.textContent = '0';
    
    updateCartUI();
    showNotification(`${item.name} added to cart!`);
}

// Update cart UI
function updateCartUI() {
    // Update cart count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalCount;
    
    // Update cart items in sidebar
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">Rs ${item.price} each</div>
                </div>
                <div class="cart-item-controls">
                    <span class="cart-quantity">Qty: ${item.quantity}</span>
                    <div class="cart-actions">
                        <button class="cart-btn" onclick="updateCartItem(${item.id}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <button class="cart-btn" onclick="updateCartItem(${item.id}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button class="cart-btn remove" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // Update summary
    updateSummary();
}

// Update cart item quantity
function updateCartItem(itemId, change) {
    const cartItem = cart.find(item => item.id === itemId);
    if (cartItem) {
        cartItem.quantity += change;
        
        if (cartItem.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            updateCartUI();
        }
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartUI();
}

// Update checkout summary
function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const serviceCharge = subtotal * 0.1;
    const total = subtotal + serviceCharge;
    
    subtotalElement.textContent = `Rs ${subtotal}`;
    serviceChargeElement.textContent = `Rs ${serviceCharge.toFixed(2)}`;
    totalElement.textContent = `Rs ${total.toFixed(2)}`;
}

// Toggle cart sidebar
function toggleCart() {
    isCartOpen = !isCartOpen;
    checkoutSidebar.classList.toggle('active', isCartOpen);
    
    if (isCartOpen) {
        updateCartUI();
    }
}

// Clear entire cart
function clearCart() {
    if (cart.length === 0) {
        alert('Your cart is already empty!');
        return;
    }
    
    if (confirm('Are you sure you want to clear your order?')) {
        cart = [];
        updateCartUI();
        showNotification('Order cleared!');
    }
}

// Place order
function placeOrder() {
    if (cart.length === 0) {
        alert('Your cart is empty! Please add some items first.');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.1;
    
    // Show success modal
    successModal.classList.add('active');
    
    // Reset cart after order
    cart = [];
    updateCartUI();
}

// Close modal
function closeModal() {
    successModal.classList.remove('active');
}

// Message modal (validation/errors/info)
function showMessageModal(message) {
    if (!messageModal || !messageModalText) {
        // Fallback if modal DOM isn't present
        alert(message);
        return;
    }

    messageModalText.textContent = message;
    messageModal.classList.add('active');
    messageModal.setAttribute('aria-hidden', 'false');
}

function closeMessageModal() {
    if (!messageModal) return;
    messageModal.classList.remove('active');
    messageModal.setAttribute('aria-hidden', 'true');
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Close cart when clicking outside
document.addEventListener('click', (e) => {
    if (isCartOpen && !checkoutSidebar.contains(e.target) && !document.querySelector('.cart-icon').contains(e.target)) {
        toggleCart();
    }
});

// Close modal when clicking outside
successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
        closeModal();
    }
});

// Close message modal when clicking outside
if (messageModal) {
    messageModal.addEventListener('click', (e) => {
        if (e.target === messageModal) {
            closeMessageModal();
        }
    });
}

// Handle escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (isCartOpen) {
            toggleCart();
        }
        if (successModal.classList.contains('active')) {
            closeModal();
        }
        if (messageModal && messageModal.classList.contains('active')) {
            closeMessageModal();
        }
    }
});