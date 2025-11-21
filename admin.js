
document.addEventListener('DOMContentLoaded', function() {
    const addProductBtn = document.getElementById('addProductBtn');
    const productForm = document.getElementById('productForm');
    const adminProductForm = document.getElementById('adminProductForm');
    const cancelBtn = document.getElementById('cancelBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const adminProductsContainer = document.getElementById('adminProductsContainer');
    const formTitle = document.getElementById('formTitle');

    // Check if user is admin
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    if (!isAdmin) {
        window.location.href = 'index.html';
        return;
    }

    // Event Listeners
    addProductBtn.addEventListener('click', showAddForm);
    cancelBtn.addEventListener('click', hideForm);
    adminProductForm.addEventListener('submit', handleProductSubmit);
    logoutBtn.addEventListener('click', logout);

    // Load products for admin
    loadAdminProducts();

    // Functions
    function showAddForm() {
        formTitle.textContent = 'Add Product';
        adminProductForm.reset();
        document.getElementById('productId').value = '';
        productForm.style.display = 'block';
    }

    function showEditForm(product) {
        formTitle.textContent = 'Edit Product';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productImage').value = product.image_path || '';
        productForm.style.display = 'block';
    }

    function hideForm() {
        productForm.style.display = 'none';
    }

    async function handleProductSubmit(e) {
        e.preventDefault();
        const formData = new FormData(adminProductForm);
        const data = {
            id: formData.get('id'),
            name: formData.get('name'),
            description: formData.get('description'),
            price: formData.get('price'),
            image_path: formData.get('image_path')
        };

        try {
            const url = data.id ? 'update_product.php' : 'add_product.php';
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                hideForm();
                loadAdminProducts();
                showMessage('Product saved successfully!', 'success');
            } else {
                showMessage(result.message, 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
            console.error('Error:', error);
        }
    }

    async function loadAdminProducts() {
        try {
            const response = await fetch('products.php');
            const products = await response.json();
            
            adminProductsContainer.innerHTML = '';
            
            products.forEach(product => {
                const productItem = document.createElement('div');
                productItem.className = 'product-item';
                productItem.innerHTML = `
                    <div>
                        <h4>${product.name}</h4>
                        <p>${product.description}</p>
                        <p>Price: $${product.price}</p>
                    </div>
                    <div class="product-actions">
                        <button class="btn edit-btn" data-product-id="${product.id}">Edit</button>
                        <button class="btn delete-btn" data-product-id="${product.id}">Delete</button>
                    </div>
                `;
                
                adminProductsContainer.appendChild(productItem);
            });
            
            // Add event listeners to edit and delete buttons
            document.querySelectorAll('.edit-btn').forEach(button => {
                button.addEventListener('click', handleEdit);
            });
            
            document.querySelectorAll('.delete-btn').forEach(button => {
                button.addEventListener('click', handleDelete);
            });
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    function handleEdit(e) {
        const productId = e.target.getAttribute('data-product-id');
        
        // Find the product in the list (in a real app, you'd fetch from server)
        const productItem = e.target.closest('.product-item');
        const product = {
            id: productId,
            name: productItem.querySelector('h4').textContent,
            description: productItem.querySelector('p').textContent,
            price: parseFloat(productItem.querySelector('p:nth-child(3)').textContent.replace('Price: $', '')),
            image_path: '' // You would need to store this in a data attribute
        };
        
        showEditForm(product);
    }

    async function handleDelete(e) {
        const productId = e.target.getAttribute('data-product-id');
        
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                const response = await fetch('delete_product.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ id: productId })
                });

                const result = await response.json();
                
                if (result.success) {
                    loadAdminProducts();
                    showMessage('Product deleted successfully!', 'success');
                } else {
                    showMessage(result.message, 'error');
                }
            } catch (error) {
                showMessage('An error occurred. Please try again.', 'error');
                console.error('Error:', error);
            }
        }
    }

    function logout() {
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('isAdmin');
        window.location.href = 'index.html';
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