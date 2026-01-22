import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, Edit, ArrowLeft } from 'lucide-react';
import './Admin.css';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const userInfo = React.useMemo(() => JSON.parse(localStorage.getItem('adminInfo')), []);

    useEffect(() => {
        if (!userInfo) {
            navigate('/admin/login');
            return;
        }
        fetchProducts();
    }, [navigate, userInfo]);

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await res.json();
            setProducts(data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch products');
            setLoading(false);
        }
    };

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const res = await fetch(`/api/products/${id}`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                });

                if (res.ok) {
                    fetchProducts();
                } else {
                    alert('Failed to delete product');
                }
            } catch (err) {
                alert('Error deleting product');
            }
        }
    };

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/admin/dashboard" className="action-btn">
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="admin-title">Products</h1>
                </div>
                <Link to="/admin/product/add" className="admin-btn" style={{ width: 'auto' }}>
                    <Plus size={20} style={{ marginRight: '0.5rem' }} /> Add Product
                </Link>
            </div>

            {loading ? (
                <div className="loading-spinner"></div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>NAME</th>
                            <th>PRICE</th>
                            <th>CATEGORY</th>
                            <th>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product._id}>
                                <td>{product.productId || product._id.substring(0, 10)}...</td>
                                <td>{product.name}</td>
                                <td>${product.regularPrice}</td>
                                <td>{typeof product.category === 'object' ? product.category?.name : product.category}</td>
                                <td>
                                    <Link to={`/admin/product/edit/${product._id}`} className="action-btn edit">
                                        <Edit size={18} />
                                    </Link>
                                    <button
                                        className="action-btn delete"
                                        onClick={() => deleteHandler(product._id)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default ProductList;
