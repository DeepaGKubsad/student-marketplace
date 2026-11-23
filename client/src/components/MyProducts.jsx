import { useEffect, useState } from 'react';
import API from '../api';
import './MyProducts.css';

function MyProducts({ refreshKey, onProductsChanged }) {
    const [products, setProducts] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const [editForm, setEditForm] = useState({
        productName: '',
        description: '',
        category: '',
        price: ''
    });

    const [message, setMessage] = useState('Loading your products...');

    useEffect(() => {
        const fetchMyProducts = async () => {
            try {
                const token = localStorage.getItem('studentToken');

                const response = await API.get('/products/my-products', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const productList = Array.isArray(response.data)
                    ? response.data
                    : response.data.products || [];

                setProducts(productList);
                setMessage('');
            } catch (error) {
                console.log('My products error:', error.response?.data || error.message);
                setMessage('Unable to load your products.');
            }
        };

        fetchMyProducts();
    }, [refreshKey]);

    const handleDelete = async (id) => {
        try {
            const token = localStorage.getItem('studentToken');

            await API.delete(`/products/delete/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setProducts(products.filter((product) => product._id !== id));
            onProductsChanged?.();
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to delete product');
        }
    };

    const handleMarkSold = async (id) => {
        try {
            const token = localStorage.getItem('studentToken');

            await API.patch(`/products/mark-sold/${id}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setProducts(products.map((product) =>
                product._id === id
                    ? { ...product, status: 'Sold' }
                    : product
            ));
            onProductsChanged?.();
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to update product');
        }
    };

    const handleEdit = (product) => {
        setEditingId(product._id);

        setEditForm({
            productName: product.productName,
            description: product.description,
            category: product.category,
            price: product.price
        });
    };

    const handleUpdate = async (id) => {
        try {
            const token = localStorage.getItem('studentToken');

            await API.put(
                `/products/update/${id}`,
                {
                    ...editForm,
                    price: Number(editForm.price)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setProducts(products.map((product) =>
                product._id === id
                    ? { ...product, ...editForm, price: Number(editForm.price) }
                    : product
            ));

            setEditingId(null);
            onProductsChanged?.();
            alert('Product updated successfully!');
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to update product');
        }
    };

    return (
        <div className="my-products-container">

            {message && <p className="my-products-message">{message}</p>}

            {products.length === 0 && !message ? (
                <div className="my-products-empty">
                    <span>📋</span>
                    <h3>You haven't listed any products yet</h3>
                    <p>Your added products will appear here.</p>
                </div>
            ) : (
                <div className="my-products-grid">
                    {products.map((product) => (
                        <div className="my-product-card" key={product._id}>

                            <div className="my-product-image-wrapper">
                                {product.productImage ? (
                                    <img
                                        className="my-product-image"
                                        src={`http://localhost:5000${product.productImage}`}
                                        alt={product.productName}
                                    />
                                ) : (
                                    <div className="my-product-no-image">
                                        <span>📦</span>
                                        <p>No image available</p>
                                    </div>
                                )}

                                <span className={`my-product-status ${product.status === 'Sold' ? 'sold' : 'available'}`}>
                                    {product.status || 'Available'}
                                </span>
                            </div>

                            <div className="my-product-content">
                                {editingId === product._id ? (
                                    <div className="my-product-edit-form">
                                        <h3>Edit Product</h3>

                                        <label>Product Name</label>
                                        <input
                                            value={editForm.productName}
                                            onChange={(e) => setEditForm({
                                                ...editForm,
                                                productName: e.target.value
                                            })}
                                            placeholder="Product Name"
                                        />

                                        <label>Description</label>
                                        <textarea
                                            value={editForm.description}
                                            onChange={(e) => setEditForm({
                                                ...editForm,
                                                description: e.target.value
                                            })}
                                            placeholder="Description"
                                        />

                                        <label>Category</label>
                                        <input
                                            value={editForm.category}
                                            onChange={(e) => setEditForm({
                                                ...editForm,
                                                category: e.target.value
                                            })}
                                            placeholder="Category"
                                        />

                                        <label>Price (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={editForm.price}
                                            onChange={(e) => setEditForm({
                                                ...editForm,
                                                price: e.target.value
                                            })}
                                            placeholder="Price"
                                        />

                                        <div className="my-product-actions edit-actions">
                                            <button
                                                className="save-product-btn"
                                                onClick={() => handleUpdate(product._id)}
                                            >
                                                Save Changes
                                            </button>

                                            <button
                                                className="cancel-edit-btn"
                                                onClick={() => setEditingId(null)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <h3>{product.productName}</h3>

                                        <p className="my-product-description">
                                            {product.description}
                                        </p>

                                        <p className="my-product-price">
                                            ₹{product.price}
                                        </p>

                                        <p className="my-product-category">
                                            Category: {product.category}
                                        </p>

                                        <div className="my-product-actions">
                                            <button
                                                className="edit-product-btn"
                                                onClick={() => handleEdit(product)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-product-btn"
                                                onClick={() => handleDelete(product._id)}
                                            >
                                                Delete
                                            </button>

                                            {product.status !== 'Sold' && (
                                                <button
                                                    className="mark-sold-btn"
                                                    onClick={() => handleMarkSold(product._id)}
                                                >
                                                    Mark as Sold
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyProducts;