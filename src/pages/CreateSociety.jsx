import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './CreateSociety.css';

const CreateSociety = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'technical',
        tags: [],
        contactInfo: {
            email: '',
            phone: '',
            location: ''
        }
    });
    const [tagInput, setTagInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const categories = [
        { value: 'technical', label: 'Technical', icon: '💻' },
        { value: 'cultural', label: 'Cultural', icon: '🎭' },
        { value: 'sports', label: 'Sports', icon: '⚽' },
        { value: 'academic', label: 'Academic', icon: '📚' },
        { value: 'professional', label: 'Professional', icon: '💼' },
        { value: 'social', label: 'Social', icon: '🤝' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('contactInfo.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                contactInfo: {
                    ...prev.contactInfo,
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleAddTag = (e) => {
        e.preventDefault();
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, tagInput.trim()]
            }));
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Get current user from localStorage or context
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (!currentUser._id) {
                setError('Please login to create a society');
                return;
            }

            const societyData = {
                ...formData,
                presidentId: currentUser._id
            };

            const response = await axios.post('http://localhost:3000/societies', societyData);
            
            if (response.data.success) {
                setSuccess('Society created successfully!');
                setTimeout(() => {
                    navigate('/societies');
                }, 2000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create society');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-society-container">
            <div className="create-society-header">
                <h1>Create New Society</h1>
                <p>Start a new community and bring people together</p>
            </div>

            <div className="create-society-form-container">
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleSubmit} className="create-society-form">
                    <div className="form-group">
                        <label htmlFor="name">Society Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Enter society name"
                            className="form-input"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            placeholder="Describe your society's mission and activities"
                            rows="4"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category">Category *</label>
                        <div className="category-grid">
                            {categories.map(cat => (
                                <label key={cat.value} className="category-option">
                                    <input
                                        type="radio"
                                        name="category"
                                        value={cat.value}
                                        checked={formData.category === cat.value}
                                        onChange={handleChange}
                                    />
                                    <div className="category-card">
                                        <span className="category-icon">{cat.icon}</span>
                                        <span className="category-label">{cat.label}</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Tags</label>
                        <div className="tag-input-container">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddTag(e)}
                                placeholder="Add tags and press Enter"
                                className="tag-input"
                            />
                            <button type="button" onClick={handleAddTag} className="add-tag-btn">
                                Add
                            </button>
                        </div>
                        <div className="tags-container">
                            {formData.tags.map((tag, index) => (
                                <span key={index} className="tag">
                                    {tag}
                                    <button type="button" onClick={() => removeTag(tag)} className="remove-tag">
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <h3>Contact Information</h3>
                        <div className="contact-grid">
                            <div className="contact-field">
                                <label htmlFor="email">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="contactInfo.email"
                                    value={formData.contactInfo.email}
                                    onChange={handleChange}
                                    placeholder="society@university.edu"
                                    className="form-input"
                                />
                            </div>
                            <div className="contact-field">
                                <label htmlFor="phone">Phone</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="contactInfo.phone"
                                    value={formData.contactInfo.phone}
                                    onChange={handleChange}
                                    placeholder="+1234567890"
                                    className="form-input"
                                />
                            </div>
                            <div className="contact-field">
                                <label htmlFor="location">Location</label>
                                <input
                                    type="text"
                                    id="location"
                                    name="contactInfo.location"
                                    value={formData.contactInfo.location}
                                    onChange={handleChange}
                                    placeholder="Building, Room Number"
                                    className="form-input"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            onClick={() => navigate('/societies')}
                            className="cancel-btn"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={loading}
                        >
                            {loading ? 'Creating...' : 'Create Society'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateSociety;
