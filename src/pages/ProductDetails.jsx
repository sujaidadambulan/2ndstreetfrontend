import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Share2, ShieldCheck, Truck } from 'lucide-react';
import ProductCard from '../components/ui/ProductCard';
import './ProductDetails.css';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState('');

    // Mock WhatsApp Number - Replace with actual number
    // WhatsApp Number
    const WHATSAPP_NUMBER = "9048376099";

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                setLoading(true);
                // Fetch current product
                const res = await fetch(`/api/products/${id}`);
                if (!res.ok) throw new Error('Product not found');
                const data = await res.json();
                setProduct(data);

                // Fetch all products for recommendations (simple filtering)
                const allRes = await fetch('/api/products');
                const allData = await allRes.json();

                // Filter by same fit, excluding current product
                const fitId = typeof data.fit === 'object' ? data.fit?._id : data.fit;

                let similar = [];
                if (fitId) {
                    similar = allData.filter(p => {
                        const pFitId = typeof p.fit === 'object' ? p.fit?._id : p.fit;
                        return pFitId === fitId && (p._id || p.id) !== (data._id || data.id);
                    });
                }

                // If no similar fit, fallback to same category
                if (similar.length === 0 && data.category) {
                    const catId = typeof data.category === 'object' ? data.category?._id : data.category;
                    similar = allData.filter(p => {
                        const pCatId = typeof p.category === 'object' ? p.category?._id : p.category;
                        return pCatId === catId && (p._id || p.id) !== (data._id || data.id);
                    });
                }

                setRelatedProducts(similar.slice(0, 4));
            } catch (err) {
                console.error("Error fetching details:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetails();
        // Reset scroll
        window.scrollTo(0, 0);
    }, [id]);

    const handleWhatsAppBuy = () => {
        if (!product) return;

        if (product.sizes && product.sizes.length > 0 && !selectedSize) {
            alert('Please select a size first');
            return;
        }

        const categoryName = typeof product.category === 'object' ? product.category?.name : 'N/A';
        const fitName = typeof product.fit === 'object' ? product.fit?.name : (product.fit || 'Standard');
        const price = product.discountPrice || product.regularPrice;

        const message = `Hi, I'm interested in ordering:
*Item:* ${product.name}
*Price:* $${price}
*Category:* ${categoryName}
*Fit:* ${fitName}
${selectedSize ? `*Size:* ${selectedSize}\n` : ''}*ID:* ${product.productId || product._id}

Is this item available for order?`;

        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    if (loading) return <div className="product-details-container loading"><div className="loading-spinner"></div></div>;
    if (error) return <div className="product-details-container error"><p>Error: {error}</p><Link to="/shop" className="back-link">Back to Shop</Link></div>;
    if (!product) return null;

    const images = product.images && product.images.length > 0 ? product.images : [product.image];

    return (
        <div className="product-details-page">
            <div className="container">
                <Link to="/shop" className="back-nav">
                    <ArrowLeft size={20} />
                    <span>Back to Shop</span>
                </Link>

                <div className="product-details-grid">
                    {/* Image Gallery */}
                    <div className="product-gallery">
                        <motion.div
                            className="main-image-container"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            <img src={images[selectedImage]} alt={product.name} className="main-image" />
                        </motion.div>
                        {images.length > 1 && (
                            <div className="thumbnail-list">
                                {images.map((img, index) => (
                                    <button
                                        key={index}
                                        className={`thumbnail-btn ${selectedImage === index ? 'active' : ''}`}
                                        onClick={() => setSelectedImage(index)}
                                    >
                                        <img src={img} alt={`View ${index + 1}`} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <motion.div
                        className="product-info-section"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <div className="product-header">
                            <span className="product-subtitle">
                                {typeof product.category === 'object' ? product.category?.name : product.category}
                                {product.fit && ` • ${typeof product.fit === 'object' ? product.fit?.name : product.fit} Fit`}
                            </span>
                            <h1 className="product-title">{product.name}</h1>
                            <div className="product-price-container">
                                {product.discountPrice ? (
                                    <>
                                        <span className="current-price">${product.discountPrice}</span>
                                        <span className="original-price">${product.regularPrice}</span>
                                    </>
                                ) : (
                                    <span className="current-price">${product.regularPrice}</span>
                                )}
                            </div>
                        </div>

                        <div className="product-description">
                            <p>{product.description}</p>
                        </div>

                        {product.sizes && product.sizes.length > 0 && (
                            <div className="product-options">
                                <label>Select Size</label>
                                <div className="size-grid">
                                    {product.sizes.map(size => (
                                        <div
                                            key={size}
                                            className={`size-badge ${selectedSize === size ? 'active' : ''}`}
                                            onClick={() => setSelectedSize(size)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {size}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="product-actions">
                            <button className="whatsapp-btn" onClick={handleWhatsAppBuy}>
                                <MessageCircle size={20} />
                                <span>Buy on WhatsApp</span>
                            </button>
                        </div>

                        <div className="product-meta">
                            <div className="meta-item">
                                <Truck size={18} />
                                <span>Free shipping on orders over $150</span>
                            </div>
                            <div className="meta-item">
                                <ShieldCheck size={18} />
                                <span>Quality guarantee</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="related-products-section">
                        <h2 className="section-title">You May Also Like</h2>
                        <div className="product-grid">
                            {relatedProducts.map(p => (
                                <ProductCard key={p._id || p.id} product={p} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductDetails;
