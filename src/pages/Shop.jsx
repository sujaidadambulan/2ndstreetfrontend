import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ui/ProductCard';
import './Shop.css';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch categories and products in parallel
                const [catsRes, prodsRes] = await Promise.all([
                    fetch('/api/categories'),
                    fetch('/api/products')
                ]);

                if (!catsRes.ok || !prodsRes.ok) {
                    throw new Error('Failed to fetch data');
                }

                const catsData = await catsRes.json();
                const prodsData = await prodsRes.json();

                // Extract category names for the filter bar
                const categoryNames = ['All', ...catsData.map(c => c.name)];
                setCategories(categoryNames);
                setProducts(prodsData);
            } catch (err) {
                console.error('Error fetching shop data:', err);
                setError('Failed to load products. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredProducts = filter === 'All'
        ? products
        : products.filter(p => {
            const catName = typeof p.category === 'object' ? p.category?.name : p.category;
            return catName === filter;
        });

    if (loading) {
        return (
            <div className="shop-page container loading">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="shop-page container error">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="shop-page container">
            <div className="shop-header">
                <h1>Collection</h1>
                <div className="filter-bar">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`filter-btn ${filter === cat ? 'active' : ''}`}
                            onClick={() => setFilter(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {filteredProducts.length === 0 ? (
                <div className="no-products">
                    <p>No products found in this category.</p>
                </div>
            ) : (
                <div className="product-grid">
                    {filteredProducts.map(product => (
                        <ProductCard key={product._id || product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Shop;
