document.addEventListener('DOMContentLoaded', () => {
    // --- Cart Management Functions ---
    const getCart = () => JSON.parse(localStorage.getItem('watchCart')) || [];
    const saveCart = (cart) => localStorage.setItem('watchCart', JSON.stringify(cart));

    const addToCart = (productId) => {
        const cart = getCart();
        const numericProductId = parseInt(productId);
        const existingProduct = cart.find(item => item.id === numericProductId);

        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.push({ id: numericProductId, quantity: 1 });
        }
        saveCart(cart);
        updateCartCount();
        alert('Added to cart!'); // Simple confirmation
    };

    const updateCartCount = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
            cartCountElement.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    };

    // --- Hamburger Menu ---
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('main-nav');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('is-active');
            navMenu.classList.toggle('is-active');
        });
    }

    // --- Live Clock ---
    const clockElement = document.getElementById('clock');
    if (clockElement) {
        const updateClock = () => {
            const now = new Date();
            const options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' };
            clockElement.textContent = now.toLocaleTimeString('en-IN', options);
        };
        updateClock();
        setInterval(updateClock, 1000);
    }
    
    // --- Active Page Link Highlighting ---
    const navLinks = document.querySelectorAll('.main-nav a');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // --- Dynamic Product Loading ---
    const createProductCard = (product) => `
        <div class="product-card">
            <a href="product-detail.html?id=${product.id}">
                <img src="${product.imageSrc}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <div class="product-price">₹${product.price}</div>
                </div>
            </a>
            <div class="card-buttons">
                <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `;

    // Event delegation for "Add to Cart" buttons
    document.body.addEventListener('click', (event) => {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const productId = event.target.dataset.productId;
            addToCart(productId);
        }
    });

    // Load featured products on home page
    const featuredGrid = document.getElementById('featured-products-grid');
    if (featuredGrid) {
        featuredGrid.innerHTML = products.slice(0, 4).map(createProductCard).join('');
    }

    // Load all products on products page
    const allProductsGrid = document.getElementById('all-products-grid');
    if (allProductsGrid) {
        allProductsGrid.innerHTML = products.map(createProductCard).join('');
    }

    // Load single product on detail page
    const productDetailContainer = document.getElementById('product-detail-container');
    if (productDetailContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        const product = products.find(p => p.id === parseInt(productId));

        if (product) {
            document.title = `${product.name} - The Heritage Timekeeper`;
            productDetailContainer.innerHTML = `
                <div class="product-detail-image">
                    <img src="${product.imageSrc}" alt="${product.name}">
                </div>
                <div class="product-detail-info">
                    <h1>${product.name}</h1>
                    <div class="price">₹${product.price}</div>
                    <p class="description">${product.longDescription}</p>
                    <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}">Add to Cart</button>
                </div>
            `;
        } else {
            productDetailContainer.innerHTML = '<h1>Product not found!</h1><p>The watch you are looking for does not exist. <a href="products.html">Return to collection</a>.</p>';
        }
    }

    // --- CART PAGE LOGIC ---
    const displayCartItems = () => {
        const cart = getCart();
        const cartItemsContainer = document.getElementById('cart-items');
        const cartSummaryContainer = document.getElementById('cart-summary');
        
        if (!cartItemsContainer || !cartSummaryContainer) return;

        if (cart.length === 0) {
            document.getElementById('cart-layout').innerHTML = `
                <div class="cart-empty-message">
                    <h2>Your Cart is Empty</h2>
                    <p>Looks like you haven't added any timeless pieces yet.</p>
                    <a href="products.html" class="btn btn-primary">Explore Collection</a>
                </div>
            `;
            return;
        }

        let subtotal = 0;
        cartItemsContainer.innerHTML = ''; // Clear existing items

        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product) {
                const priceNumeric = parseFloat(product.price.replace(/,/g, ''));
                subtotal += item.quantity * priceNumeric;

                cartItemsContainer.innerHTML += `
                    <div class="cart-item">
                        <img src="${product.imageSrc}" alt="${product.name}" class="cart-item-img">
                        <div class="cart-item-info">
                            <h4>${product.name}</h4>
                            <div class="price">₹${product.price}</div>
                            <span class="cart-item-remove" data-product-id="${product.id}">Remove</span>
                        </div>
                        <div class="cart-item-quantity">
                            <input type="number" value="${item.quantity}" min="1" data-product-id="${product.id}">
                        </div>
                        <div class="price">₹${(item.quantity * priceNumeric).toLocaleString('en-IN')}</div>
                    </div>
                `;
            }
        });

        // Update summary
        document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        document.getElementById('total').textContent = `₹${subtotal.toLocaleString('en-IN')}`; // Assuming no tax/shipping
    };
    
    // Event listeners for cart page
    const cartPage = document.getElementById('cart-layout');
    if (cartPage) {
        displayCartItems(); // Initial display

        cartPage.addEventListener('click', (e) => {
            if (e.target.classList.contains('cart-item-remove')) {
                const productId = parseInt(e.target.dataset.productId);
                let cart = getCart();
                cart = cart.filter(item => item.id !== productId);
                saveCart(cart);
                displayCartItems();
                updateCartCount();
            }
        });

        cartPage.addEventListener('change', (e) => {
            if (e.target.matches('input[type="number"]')) {
                const productId = parseInt(e.target.dataset.productId);
                const quantity = parseInt(e.target.value);
                let cart = getCart();
                const item = cart.find(i => i.id === productId);
                if (item && quantity > 0) {
                    item.quantity = quantity;
                } else {
                    // Remove if quantity is 0 or less
                    cart = cart.filter(i => i.id !== productId);
                }
                saveCart(cart);
                displayCartItems();
                updateCartCount();
            }
        });

        document.getElementById('whatsapp-checkout-btn').addEventListener('click', () => {
            const yourPhoneNumber = "911234567890"; // IMPORTANT: Replace with your WhatsApp number
            const cart = getCart();
            let message = "Hello! I'd like to order the following items from The Heritage Timekeeper:\n\n";
            let total = 0;

            cart.forEach(item => {
                const product = products.find(p => p.id === item.id);
                if (product) {
                    const priceNumeric = parseFloat(product.price.replace(/,/g, ''));
                    total += item.quantity * priceNumeric;
                    message += `- ${product.name} (x${item.quantity})\n`;
                }
            });

            message += `\n*Total: ₹${total.toLocaleString('en-IN')}*`;
            
            const whatsappUrl = `https://wa.me/${7736637200}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });
    }

    // --- Initial Cart Count on page load ---
    updateCartCount();
});