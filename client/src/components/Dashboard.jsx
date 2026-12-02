import { useEffect, useState } from 'react';
import API from '../api';
import './Dashboard.css';
import AddProduct from './AddProduct';
import MyProducts from './MyProducts';

function Dashboard() {
    const handleLogout = () => {
        localStorage.removeItem('studentToken');
        window.location.reload();
    };

    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState('Loading products...');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [contactSellerId, setContactSellerId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [showAddProduct, setShowAddProduct] = useState(false);

    const handleProductsChanged = () => {
        setRefreshKey((previous) => previous + 1);
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await API.get('/products/all');
                const productList = Array.isArray(response.data)
                    ? response.data
                    : response.data.products || [];

                setProducts(productList);
                setMessage('');
            } catch (error) {
                console.log('Product loading error:', error);
                setMessage('Unable to load products.');
            }
        };

        fetchProducts();
    }, [refreshKey]);

    const handleSearch = async () => {
        try {
            const keyword = searchTerm.trim();

            const response = keyword
                ? await API.get(`/products/search?keyword=${encodeURIComponent(keyword)}`)
                : await API.get('/products/all');

            const productList = Array.isArray(response.data)
                ? response.data
                : response.data.products || [];

            setProducts(productList);
            setMessage('');
        } catch (error) {
            console.log('Search error:', error);
            setMessage('Unable to search products.');
        }
    };

    const handleCategoryFilter = async (category) => {
        setSelectedCategory(category);
        setSearchTerm('');

        try {
            const response = category
                ? await API.get(`/products/search?keyword=${encodeURIComponent(category)}`)
                : await API.get('/products/all');

            const productList = Array.isArray(response.data)
                ? response.data
                : response.data.products || [];

            setProducts(productList);
            setMessage('');
        } catch (error) {
            console.log('Category filter error:', error);
            setMessage('Unable to filter products.');
        }
    };

    const handleClear = async () => {
        setSearchTerm('');
        setSelectedCategory('');

        try {
            const response = await API.get('/products/all');

            const productList = Array.isArray(response.data)
                ? response.data
                : response.data.products || [];

            setProducts(productList);
            setMessage('');
        } catch (error) {
            console.log('Product loading error:', error);
            setMessage('Unable to load products.');
        }
    };

    return (
        <div className="dashboard-container">

            {/* Dashboard Header */}
            <div className="dashboard-header">
                <div>
                    <span className="dashboard-eyebrow">
                        CAMPUSMART STUDENT SPACE
                    </span>
                    <h1>Student Dashboard</h1>
                    <p>Manage your products and discover items shared by students.</p>
                </div>

                <button className="dashboard-logout" onClick={handleLogout}>
                    Logout <span>↗</span>
                </button>
            </div>

            {/* Available Products Section */}
            <section className="dashboard-section available-section">
                <div className="dashboard-section-heading">
                    <div>
                        <span className="dashboard-eyebrow">DISCOVER ITEMS</span>
                        <h2>Available Products</h2>
                        <p>Explore products listed by your fellow students.</p>
                    </div>
                    <span className="section-icon">🛍️</span>
                </div>

                {/* Search */}
                <div className="product-search-panel">
                    <div className="search-input-wrapper">
                        <span>⌕</span>
                        <input
                            type="text"
                            placeholder="Search by product name or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSearch();
                            }}
                        />
                    </div>

                    <button className="dashboard-primary-btn" onClick={handleSearch}>
                        Search
                    </button>

                    <button className="dashboard-secondary-btn" onClick={handleClear}>
                        Clear
                    </button>
                </div>

                {/* Category Filter */}
                <div className="category-filter-panel">
                    <label htmlFor="dashboard-category">
                        Browse by category
                    </label>

                    <select
                        id="dashboard-category"
                        value={selectedCategory}
                        onChange={(e) => handleCategoryFilter(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        <option value="Books">Books</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Calculators">Calculators</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {message && (
                    <p className="dashboard-message">{message}</p>
                )}

                {/* Product Cards */}
                {products.filter((product) => product.status !== 'Sold').length === 0 && !message ? (
                    <div className="empty-products">
                        <span>📦</span>
                        <h3>No products available yet</h3>
                        <p>Be the first to add a product to CampusMart!</p>
                    </div>
                ) : (
                    <div className="dashboard-product-grid">
                        {products
                            .filter((product) => product.status !== 'Sold')
                            .map((product) => (
                                <article className="product-card" key={product._id}>
                                    <div className="product-image-wrapper">
                                        {product.productImage ? (
                                            <img
                                                className="dashboard-product-image"
                                                src={`http://localhost:5000${product.productImage}`}
                                                alt={product.productName}
                                            />
                                        ) : (
                                            <div className="product-no-image">
                                                <span>📦</span>
                                                <p>No image available</p>
                                            </div>
                                        )}

                                        <span className={`product-status ${product.status === 'Sold' ? 'sold' : 'available'}`}>
                                            {product.status || 'Available'}
                                        </span>
                                    </div>

                                    <div className="product-card-content">
                                        <h3>{product.productName}</h3>

                                        <p className="product-description">
                                            {product.description}
                                        </p>

                                        <div className="product-card-footer">
                                            <strong className="product-price">
                                                ₹{product.price}
                                            </strong>
                                        </div>

                                        <button
                                            className="contact-seller-btn"
                                            onClick={() =>
                                                setContactSellerId(
                                                    contactSellerId === product._id
                                                        ? null
                                                        : product._id
                                                )
                                            }
                                        >
                                            {contactSellerId === product._id
                                                ? 'Hide Seller Details'
                                                : 'Contact Seller'}
                                        </button>

                                        {contactSellerId === product._id && (
                                            <div className="seller-details">
                                                <h4>Seller Details</h4>
                                                <p>
                                                    <strong>Name:</strong>{' '}
                                                    {product.studentId?.name || 'Not available'}
                                                </p>
                                                <p>
                                                    <strong>USN:</strong>{' '}
                                                    {product.studentId?.usn || 'Not available'}
                                                </p>
                                                <p>
                                                    <strong>Email:</strong>{' '}
                                                    {product.studentId?.email || 'Not available'}
                                                </p>
                                                <p>
                                                    <strong>Phone:</strong>{' '}
                                                    {product.sellerPhone
                                                        ? `+91 ${product.sellerPhone}`
                                                        : 'Not available'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                    </div>
                )}
            </section>

            {/* My Products */}
            <section className="dashboard-section my-products-section">
                <div className="dashboard-section-heading">
                    <div>
                        <span className="dashboard-eyebrow">YOUR LISTINGS</span>
                        <h2>My Products</h2>
                        <p>View and manage the products you have listed.</p>
                    </div>
                    <div className="my-products-actions">
                        <button
                            type="button"
                            className="dashboard-primary-btn add-product-open-btn"
                            onClick={() => setShowAddProduct(true)}
                        >
                            + Add Product
                        </button>

                        <span className="section-icon">📋</span>
                    </div>
                </div>

                <MyProducts
                    refreshKey={refreshKey}
                    onProductsChanged={handleProductsChanged}
                />
            </section>

            {showAddProduct && (
                <div
                    className="add-product-modal-overlay"
                    onClick={() => setShowAddProduct(false)}
                >
                    <div
                        className="add-product-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="add-product-modal-close"
                            onClick={() => setShowAddProduct(false)}
                        >
                            ×
                        </button>

                        <AddProduct
                            onProductAdded={() => {
                                handleProductsChanged();
                                setShowAddProduct(false);
                            }}
                        />
                    </div>
                </div>
            )}

        </div>
    );
}

export default Dashboard;