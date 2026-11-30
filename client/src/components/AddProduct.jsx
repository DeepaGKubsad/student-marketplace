
import { useState } from 'react';
import API from '../api';
import './AddProduct.css';

function AddProduct({ onProductAdded }) {
    const [form, setForm] = useState({
        productName: '',
        description: '',
        category: '',
        price: '',
        condition: 'Good',
        sellerPhone: ''
    });

    const [selectedImage, setSelectedImage] = useState(null);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('studentToken');
            const formData = new FormData();

            formData.append('productName', form.productName);
            formData.append('description', form.description);
            formData.append('category', form.category);
            formData.append('price', Number(form.price));
            formData.append('condition', form.condition);
            formData.append('sellerPhone', form.sellerPhone);

            if (selectedImage) {
                formData.append('productImage', selectedImage);
            }

            const response = await API.post('/products/add', formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setMessage(response.data.message || 'Product added successfully!');

            onProductAdded?.();

            setForm({
                productName: '',
                description: '',
                category: '',
                price: '',
                condition: 'Good',
                sellerPhone: ''
            });

            setSelectedImage(null);
            e.target.reset();

        } catch (error) {
            console.error('Product upload error:', error.response?.data || error);

            setMessage(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Unable to add product.'
            );
        }
    };

    return (
        <div className="add-product-container">
            <div className="add-product-intro">
                <h3>Product Information</h3>
                <p>Fill in the details below to list your item.</p>
            </div>

            <form className="add-product-form" onSubmit={handleSubmit}>

                <div className="add-form-group">
                    <label>Product Name</label>
                    <input
                        type="text"
                        name="productName"
                        placeholder="e.g. Engineering Mathematics Textbook"
                        value={form.productName}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="add-form-group">
                    <label>Description</label>
                    <textarea
                        name="description"
                        placeholder="Describe your product..."
                        value={form.description}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="add-form-row">
                    <div className="add-form-group">
                        <label>Category</label>
                        <select
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>
                            <option value="Books">Books</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Calculators">Calculators</option>
                            <option value="Accessories">Accessories</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="add-form-group">
                        <label>Price (₹)</label>
                        <input
                            type="number"
                            name="price"
                            placeholder="Enter price"
                            min="0"
                            value={form.price}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="add-form-group">
                    <label>Product Condition</label>
                    <select
                        name="condition"
                        value={form.condition}
                        onChange={handleChange}
                    >
                        <option value="New">New</option>
                        <option value="Like New">Like New</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                    </select>
                </div>
                <div className="add-form-group">
                    <label>Seller Contact Number</label>

                    <div className="phone-input-wrapper">
                        <span className="country-code">+91</span>

                        <input
                            type="tel"
                            name="sellerPhone"
                            placeholder="Enter 10-digit mobile number"
                            value={form.sellerPhone}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                                setForm({ ...form, sellerPhone: value });
                            }}
                            pattern="[6-9][0-9]{9}"
                            title="Enter a valid 10-digit Indian mobile number"
                            maxLength={10}
                            inputMode="numeric"
                            required
                        />
                    </div>
                </div>

                <div className="add-form-group">
                    <label>Product Image <span>(Optional)</span></label>

                    <div className="image-upload-area">
                        <span className="upload-icon">↑</span>
                        <strong>Choose a product image</strong>
                        <p>Upload a clear photo of your item</p>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setSelectedImage(e.target.files[0] || null)
                            }
                        />

                        {selectedImage && (
                            <div className="selected-image-name">
                                Selected: {selectedImage.name}
                            </div>
                        )}
                    </div>
                </div>

                <button type="submit" className="add-product-submit">
                    Add Product <span>→</span>
                </button>

                {message && (
                    <p className="add-product-message" role="status">
                        {message}
                    </p>
                )}
            </form>
        </div>
    );
}

export default AddProduct;
