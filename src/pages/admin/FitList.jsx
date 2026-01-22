import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, ArrowLeft } from 'lucide-react';
import './Admin.css';

const FitList = () => {
    const [fits, setFits] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [editId, setEditId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editCategory, setEditCategory] = useState('');
    const navigate = useNavigate();

    const userInfo = React.useMemo(() => JSON.parse(localStorage.getItem('adminInfo')), []);

    useEffect(() => {
        if (!userInfo) {
            navigate('/admin/login');
            return;
        }
        fetchData();
    }, [navigate, userInfo]);

    const fetchData = async () => {
        try {
            const [fitRes, catRes] = await Promise.all([
                fetch('/api/fits'),
                fetch('/api/categories')
            ]);
            const fitData = await fitRes.json();
            const catData = await catRes.json();
            setFits(fitData);
            setCategories(catData);
            if (catData.length > 0) setCategory(catData[0]._id);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/fits', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
                body: JSON.stringify({ name, category }),
            });

            if (res.ok) {
                setName('');
                fetchData();
            } else {
                alert('Failed to create fit');
            }
        } catch (err) {
            alert('Error creating fit');
        }
    };

    const deleteHandler = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();

        if (!id) {
            alert('Cannot delete: Invalid ID');
            return;
        }

        if (window.confirm('Are you sure you want to delete this fit?')) {
            try {
                const res = await fetch(`/api/fits/${id}`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                });

                if (res.ok) {
                    fetchData();
                } else {
                    const data = await res.json();
                    alert(data.message || 'Failed to delete fit');
                }
            } catch (err) {
                console.error('Delete error:', err);
                alert('Error deleting fit');
            }
        }
    };

    const editHandler = (fit) => {
        setEditId(fit._id);
        setEditName(fit.name);
        setEditCategory(fit.category?._id || fit.category);
    };

    const updateHandler = async (id) => {
        try {
            const res = await fetch(`/api/fits/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
                body: JSON.stringify({ name: editName, category: editCategory }),
            });

            if (res.ok) {
                setEditId(null);
                fetchData();
            } else {
                alert('Failed to update fit');
            }
        } catch (err) {
            alert('Error updating fit');
        }
    };

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/admin/dashboard" className="action-btn">
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="admin-title">Fits</h1>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem' }}>
                {/* Add Form */}
                <div className="admin-form" style={{ height: 'fit-content', margin: 0 }}>
                    <h3>Add Fit</h3>
                    <form onSubmit={submitHandler}>
                        <div className="form-group">
                            <label>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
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
                        <button type="submit" className="admin-btn">Create</button>
                    </form>
                </div>

                {/* List */}
                <div>
                    {loading ? (
                        <div className="loading-spinner"></div>
                    ) : (
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>NAME</th>
                                    <th>CATEGORY</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fits.map((fit) => (
                                    <tr key={fit._id}>
                                        <td>
                                            {editId === fit._id ? (
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    className="admin-input"
                                                    style={{ marginBottom: 0 }}
                                                />
                                            ) : (
                                                fit.name
                                            )}
                                        </td>
                                        <td>
                                            {editId === fit._id ? (
                                                <select
                                                    value={editCategory}
                                                    onChange={(e) => setEditCategory(e.target.value)}
                                                    className="admin-input"
                                                    style={{ marginBottom: 0 }}
                                                >
                                                    {categories.map(cat => (
                                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                fit.category?.name || 'N/A'
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {editId === fit._id ? (
                                                    <button
                                                        className="action-btn edit"
                                                        onClick={() => updateHandler(fit._id)}
                                                    >
                                                        Save
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="action-btn edit"
                                                        onClick={() => editHandler(fit)}
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                )}
                                                <button
                                                    className="action-btn delete"
                                                    onClick={() => deleteHandler(fit._id)}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FitList;
