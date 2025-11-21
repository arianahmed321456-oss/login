
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const adminBtn = document.getElementById('adminBtn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closeButtons = document.querySelectorAll('.close');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const productsContainer = document.getElementById('productsContainer');
    const userInfo = document.getElementById('userInfo');
    const usernameDisplay = document.getElementById('usernameDisplay');

    // Check if user is logged in
    checkLoginStatus();

    // Event Listeners
    loginBtn.addEventListener('click', () => openModal(loginModal));
    signupBtn.addEventListener('click', () => openModal(signupModal));
    logoutBtn.addEventListener('click', logout);
    adminBtn.addEventListener('click', openAdminPanel);

    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            loginModal.style.display = 'none';
            signupModal.style.display = 'none';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) loginModal.style.display = 'none';
        if (e.target === signupModal) signupModal.style.display = 'none';
    });

    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);

    // Load products
    loadProducts();

    // Functions
    function openModal(modal) {
        modal.style.display = 'block';
    }

    function checkLoginStatus() {
        // Check if user is logged in (you would typically check session/cookies)
        // For demo purposes, we'll check localStorage
        const loggedInUser = localStorage.getItem('loggedInUser');
        const isAdmin = localStorage.getItem('isAdmin') === 'true';
        
        if (loggedInUser) {
            showUserInfo(loggedInUser, isAdmin);
        } else {
            hideUserInfo();
        }
    }

    function showUserInfo(username, isAdmin) {
        userInfo.style.display = 'block';
        usernameDisplay.textContent = username;
        loginBtn.style.display = 'none';
        signupBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
        
        if (isAdmin) {
            adminBtn.style.display = 'inline-block';
        }
    }

    function hideUserInfo() {
        userInfo.style.display = 'none';
        loginBtn.style.display = 'inline-block';
        signupBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'none';
        adminBtn.style.display = 'none';
    }

    async function handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(loginForm);
        const data = {
            username: formData.get('username'),
            password: formData.get('password')
        };

        try {
            const response = await fetch('login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('loggedInUser', data.username);
                localStorage.setItem('isAdmin', result.isAdmin);
                showUserInfo(data.username, result.isAdmin);
                loginModal.style.display = 'none';
                showMessage('Login successful!', 'success');
                loadProducts(); // Reload products to show buy buttons if needed
            } else {
                showMessage(result.message, 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
            console.error('Error:', error);
        }
    }

    async function handleSignup(e) {
        e.preventDefault();
        const formData = new FormData(signupForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            username: formData.get('username'),
            password: formData.get('password'),
            address: formData.get('address')
        };

        try {
            const response = await fetch('signup.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('loggedInUser', data.username);
                localStorage.setItem('isAdmin', false);
                showUserInfo(data.username, false);
                signupModal.style.display = 'none';
                showMessage('Signup successful! You can now buy products.', 'success');
                loadProducts(); // Reload products to show buy buttons
            } else {
                showMessage(result.message, 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
            console.error('Error:', error);
        }
    }

    function logout() {
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('isAdmin');
        hideUserInfo();
        showMessage('You have been logged out.', 'success');
        loadProducts(); // Reload products to hide buy buttons
    }

    async function loadProducts() {
        try {
            const response = await fetch('products.php');
            const products = await response.json();
            
            productsContainer.innerHTML = '';
            
            products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                
                const isLoggedIn = localStorage.getItem('loggedInUser');
                const isAdmin = localStorage.getItem('isAdmin') === 'true';
                
                productCard.innerHTML = `
                    <img src="${product.image_path || 'placeholder.jpg'}" alt="${product.name}" class="product-image">
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <div class="product-price">$${product.price}</div>
                        ${isLoggedIn && !isAdmin ? 
                            `<button class="buy-btn" data-product-id="${product.id}">Buy Now</button>` : 
                            ''}
                    </div>
                `;
                
                productsContainer.appendChild(productCard);
            });
            
            // Add event listeners to buy buttons
            document.querySelectorAll('.buy-btn').forEach(button => {
                button.addEventListener('click', handleBuy);
            });
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    function handleBuy(e) {
        const productId = e.target.getAttribute('data-product-id');
        const username = localStorage.getItem('loggedInUser');
        
        if (!username) {
            showMessage('Please log in to buy products.', 'error');
            return;
        }
        
        // In a real application, you would send this to your server
        showMessage(`Product ${productId} added to cart for ${username}!`, 'success');
        
        // Here you would typically make an API call to record the purchase
        console.log(`User ${username} bought product ${productId}`);
    }

    function openAdminPanel() {
        window.location.href = 'admin.php';
    }

    function showMessage(message, type) {
        // Remove any existing messages
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        
        document.querySelector('main').insertBefore(messageDiv, document.querySelector('main').firstChild);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }
});