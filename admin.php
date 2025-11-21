
<?php
include 'config.php';

// Check if user is admin
if (!isset($_SESSION['is_admin']) || !$_SESSION['is_admin']) {
    header('Location: index.html');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <div class="container">
            <h1>Admin Panel</h1>
            <div class="auth-buttons">
                <a href="index.html" class="btn">Back to Store</a>
                <button id="logoutBtn" class="btn">Logout</button>
            </div>
        </div>
    </header>

    <main class="container">
        <div class="admin-panel">
            <h2>Product Management</h2>
            
            <div class="admin-actions">
                <button id="addProductBtn" class="btn">Add New Product</button>
            </div>
            
            <div id="productForm" class="product-form" style="display: none;">
                <h3 id="formTitle">Add Product</h3>
                <form id="adminProductForm">
                    <input type="hidden" id="productId" name="id">
                    <div class="form-group">
                        <label for="productName">Product Name:</label>
                        <input type="text" id="productName" name="name" required>
                    </div>
                    <div class="form-group">
                        <label for="productDescription">Description:</label>
                        <textarea id="productDescription" name="description" required></textarea>
                    </div>
                    <div class="form-group">
                        <label for="productPrice">Price:</label>
                        <input type="number" id="productPrice" name="price" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="productImage">Image Path:</label>
                        <input type="text" id="productImage" name="image_path">
                    </div>
                    <button type="submit" class="btn">Save Product</button>
                    <button type="button" id="cancelBtn" class="btn">Cancel</button>
                </form>
            </div>
            
            <div class="products-list">
                <h3>Existing Products</h3>
                <div id="adminProductsContainer">
                    <!-- Products will be loaded here -->
                </div>
            </div>
        </div>
    </main>

    <script src="admin.js"></script>
</body>
</html>