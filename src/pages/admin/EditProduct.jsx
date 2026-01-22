import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X } from 'lucide-react';
import './Admin.css';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [regularPrice, setRegularPrice] = useState('');
    const [discountPrice, setDiscountPrice] = useState('');
    const [category, setCategory] = useState('');
    const [fit, setFit] = useState('');
    const [sizesInput, setSizesInput] = useState('');
    const [selectedImages, setSelectedImages] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);

    // Data State
    const [categories, setCategories] = useState([]);
    const [fits, setFits] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [error, setError] = useState(null);

    const userInfo = React.useMemo(() => JSON.parse(localStorage.getItem('adminInfo')), []);

    useEffect(() => {
        if (!userInfo) {
            navigate('/admin/login');
            return;
        }

        const fetchData = async () => {
            try {
                const [productRes, catRes, fitRes] = await Promise.all([
                    fetch(`/api/products/${id}`),
                    fetch('/api/categories'),
                    fetch('/api/fits')
                ]);

                const product = await productRes.json();
                const catData = await catRes.json();
                const fitData = await fitRes.json();

                setName(product.name);
                setDescription(product.description);
                setRegularPrice(product.regularPrice);
                setDiscountPrice(product.discountPrice || '');
                setCategory(product.category?._id || product.category);
                setFit(product.fit?._id || product.fit || '');
                setSizesInput(product.sizes ? product.sizes.join(', ') : product.size || '');
                setExistingImages(product.images || []);
                setPreviewImages(product.images || []);

                setCategories(catData);
                setFits(fitData);
                setFetchLoading(false);

            } catch (err) {
                console.error(err);
                setError('Failed to load product details');
                setFetchLoading(false);
            }
        };

        fetchData();
    }, [id, navigate, userInfo]);

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        const totalImages = selectedImages.length + existingImages.length + files.length;

        if (totalImages > 3) {
            setError('You can only have a maximum of 3 images');
            return;
        }

        setSelectedImages([...selectedImages, ...files]);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviewImages([...previewImages, ...newPreviews]);
        setError(null);
    };

    const removeImage = (index) => {
        const removedPreview = previewImages[index];

        // Update previews
        const newPreviews = previewImages.filter((_, i) => i !== index);
        setPreviewImages(newPreviews);

        // Check if it was an existing image
        if (existingImages.includes(removedPreview)) {
            setExistingImages(prev => prev.filter(img => img !== removedPreview));
        } else {
            // It was a newly selected image, we need to map the index
            // since previewImages contains both existing and new
            const newImageIndex = index - existingImages.length;
            if (newImageIndex >= 0) {
                const newSelected = selectedImages.filter((_, i) => i !== newImageIndex);
                setSelectedImages(newSelected);
                URL.revokeObjectURL(removedPreview);
            }
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const totalImages = existingImages.length + selectedImages.length;
        if (totalImages === 0) {
            setError('Please select at least one image');
            setLoading(false);
            return;
        }

        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('description', description);
            formData.append('regularPrice', regularPrice);
            if (discountPrice) formData.append('discountPrice', discountPrice);
            formData.append('category', category);
            if (fit) formData.append('fit', fit);

            // Handle sizes
            const sizesArray = sizesInput.split(',').map(s => s.trim()).filter(Boolean);
            formData.append('sizes', JSON.stringify(sizesArray));

            // Append existing images that weren't removed
            formData.append('images', existingImages.join(','));

            // Append new images
            selectedImages.forEach(image => {
                formData.append('images', image);
            });

            const res = await fetch(`/api/products/${id}`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to update product');
            }

            alert('Product Updated Successfully');
            navigate('/admin/products');

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) return <div className="loading-spinner"></div>;

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/admin/products" className="action-btn">
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="admin-title">Edit Product</h1>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={submitHandler} className="admin-form">
                <div className="form-group">
                    <label>Product Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={4}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Regular Price ($)</label>
                        <input
                            type="number"
                            value={regularPrice}
                            onChange={(e) => setRegularPrice(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Discount Price ($) (Optional)</label>
                        <input
                            type="number"
                            value={discountPrice}
                            onChange={(e) => setDiscountPrice(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Fit (Optional)</label>
                        <select
                            value={fit}
                            onChange={(e) => setFit(e.target.value)}
                        >
                            <option value="">Select Fit</option>
                            {fits.filter(f => (f.category?._id || f.category) === category).map(f => (
                                <option key={f._id} value={f._id}>{f.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label>Sizes (Comma separated)</label>
                    <input
                        type="text"
                        value={sizesInput}
                        onChange={(e) => setSizesInput(e.target.value)}
                        placeholder="S, M, L, XL"
                    />
                </div>

                <div className="form-group">
                    <label>Images (Max 3)</label>
                    <div className="file-input-container">
                        <input
                            type="file"
                            id="image-upload"
                            multiple
                            onChange={handleImageChange}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />
                        <label htmlFor="image-upload" className="admin-btn" style={{
                            width: 'auto',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: '#eee',
                            color: '#333'
                        }}>
                            <Upload size={18} /> Upload More Images
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        {previewImages.map((src, index) => (
                            <div key={index} style={{ position: 'relative', width: '100px', height: '133px' }}>
                                <img
                                    src={src}
                                    alt="Preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    style={{
                                        position: 'absolute',
                                        top: '-8px',
                                        right: '-8px',
                                        background: 'red',
                                        color: 'white',
                                        borderRadius: '50%',
                                        border: 'none',
                                        width: '24px',
                                        height: '24px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <button type="submit" className="admin-btn" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Product'}
                </button>
            </form>
        </div>
    );
};

export default EditProduct;
