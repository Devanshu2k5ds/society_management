import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Societies.css';

const Societies = () => {
    const navigate = useNavigate();
    const [societies, setSocieties] = useState([]);
    const [filteredSocieties, setFilteredSocieties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [viewMode, setViewMode] = useState('grid');

    const categories = [
        { value: 'all', label: 'All Societies', icon: '🏛️', count: 0 },
        { value: 'technical', label: 'Technical', icon: '💻', count: 0 },
        { value: 'cultural', label: 'Cultural', icon: '🎭', count: 0 },
        { value: 'sports', label: 'Sports', icon: '⚽', count: 0 },
        { value: 'academic', label: 'Academic', icon: '📚', count: 0 },
        { value: 'professional', label: 'Professional', icon: '💼', count: 0 },
        { value: 'social', label: 'Social', icon: '🤝', count: 0 }
    ];

    const sortOptions = [
        { value: 'newest', label: 'Newest First' },
        { value: 'oldest', label: 'Oldest First' },
        { value: 'name', label: 'Name (A-Z)' },
        { value: 'members', label: 'Most Members' }
    ];

    useEffect(() => {
        fetchSocieties();
    }, []);

    useEffect(() => {
        filterAndSortSocieties();
    }, [societies, selectedCategory, searchTerm, sortBy]);

    const fetchSocieties = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:3000/societies');
            
            if (response.data.success) {
                setSocieties(response.data.societies);
                updateCategoryCounts(response.data.societies);
            }
        } catch (err) {
            setError('Failed to fetch societies');
        } finally {
            setLoading(false);
        }
    };

    const updateCategoryCounts = (societiesList) => {
        const updatedCategories = categories.map(cat => {
            if (cat.value === 'all') {
                return { ...cat, count: societiesList.length };
            }
            return {
                ...cat,
                count: societiesList.filter(society => society.category === cat.value).length
            };
        });
        // Update the categories state if needed
    };

    const filterAndSortSocieties = () => {
        let filtered = [...societies];

        // Filter by category
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(society => society.category === selectedCategory);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(society =>
                society.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                society.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                society.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        // Sort societies
        switch (sortBy) {
            case 'newest':
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'members':
                filtered.sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0));
                break;
            default:
                break;
        }

        setFilteredSocieties(filtered);
    };

    const handleJoinSociety = async (societyId) => {
        try {
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (!currentUser._id) {
                setError('Please login to join a society');
                return;
            }

            await axios.post(`http://localhost:3000/societies/${societyId}/join`, {
                userId: currentUser._id
            });

            // Refresh societies list
            fetchSocieties();
            alert('Successfully joined the society!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to join society');
        }
    };

    const getSocietyIcon = (category) => {
        const categoryObj = categories.find(cat => cat.value === category);
        return categoryObj?.icon || '🏛️';
    };

    const getCategoryColor = (category) => {
        const colors = {
            technical: '#4CAF50',
            cultural: '#FF9800',
            sports: '#2196F3',
            academic: '#9C27B0',
            professional: '#F44336',
            social: '#00BCD4'
        };
        return colors[category] || '#666';
    };

    if (loading) {
        return (
            <div className="societies-loading">
                <div className="loading-spinner"></div>
                <p>Loading societies...</p>
            </div>
        );
    }

    return (
        <div className="societies-container">
            <div className="societies-header">
                <div className="header-content">
                    <h1>Societies</h1>
                    <p>Discover and join communities that match your interests</p>
                </div>
                <button 
                    className="create-society-btn"
                    onClick={() => navigate('/create-society')}
                >
                    + Create Society
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="societies-filters">
                <div className="filter-section">
                    <div className="search-bar">
                        <input
                            type="text"
                            placeholder="Search societies..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                    
                    <div className="filter-controls">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="category-filter"
                        >
                            {categories.map(cat => (
                                <option key={cat.value} value={cat.value}>
                                    {cat.icon} {cat.label} ({cat.count})
                                </option>
                            ))}
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="sort-filter"
                        >
                            {sortOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        <div className="view-toggle">
                            <button
                                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                                onClick={() => setViewMode('grid')}
                            >
                                Grid
                            </button>
                            <button
                                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                                onClick={() => setViewMode('list')}
                            >
                                List
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="categories-overview">
                {categories.filter(cat => cat.value !== 'all').map(category => (
                    <div
                        key={category.value}
                        className={`category-card ${selectedCategory === category.value ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(category.value)}
                    >
                        <div className="category-icon-large">{category.icon}</div>
                        <div className="category-info">
                            <h3>{category.label}</h3>
                            <p>{category.count} societies</p>
                        </div>
                    </div>
                ))}
            </div>


            <div className="societies-content">
                <div className="results-header">
                    <h2>
                        {selectedCategory === 'all' ? 'All Societies' : categories.find(cat => cat.value === selectedCategory)?.label}
                        <span className="results-count">({filteredSocieties.length})</span>
                    </h2>
                </div>

                {filteredSocieties.length === 0 ? (
                    <div className="no-societies">
                        <div className="no-societies-icon">🔍</div>
                        <h3>No societies found</h3>
                        <p>Try adjusting your filters or create a new society</p>
                        <button 
                            className="create-first-society-btn"
                            onClick={() => navigate('/create-society')}
                        >
                            Create First Society
                        </button>
                    </div>
                ) : (
                    <div className={`societies-grid ${viewMode}`}>
                        {filteredSocieties.map((society, index) => (
                            <div key={society._id} className="society-card" style={{ '--index': index }}>
                                <div className="society-header">
                                    <div 
                                        className="society-icon"
                                        style={{ backgroundColor: getCategoryColor(society.category) }}
                                    >
                                        {getSocietyIcon(society.category)}
                                    </div>
                                    <div className="society-badge">
                                        {categories.find(cat => cat.value === society.category)?.label}
                                    </div>
                                </div>

                                <div className="society-content">
                                    <h3 className="society-name">{society.name}</h3>
                                    <p className="society-description">{society.description}</p>
                                    
                                    <div className="society-meta">
                                        <div className="meta-item">
                                            <span className="meta-icon">👥</span>
                                            <span>{society.members?.length || 0} members</span>
                                        </div>
                                        <div className="meta-item">
                                            <span className="meta-icon">👑</span>
                                            <span>{society.president?.name}</span>
                                        </div>
                                    </div>

                                    {society.tags && society.tags.length > 0 && (
                                        <div className="society-tags">
                                            {society.tags.slice(0, 3).map((tag, tagIndex) => (
                                                <span key={tagIndex} className="society-tag">
                                                    {tag}
                                                </span>
                                            ))}
                                            {society.tags.length > 3 && (
                                                <span className="society-tag more">
                                                    +{society.tags.length - 3}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {society.contactInfo?.location && (
                                        <div className="society-location">
                                            <span className="location-icon">📍</span>
                                            {society.contactInfo.location}
                                        </div>
                                    )}
                                </div>

                                <div className="society-actions">
                                    <button 
                                        className="view-society-btn"
                                        onClick={() => navigate(`/societies/${society._id}`)}
                                    >
                                        View Details
                                    </button>
                                    <button 
                                        className="join-society-btn"
                                        onClick={() => handleJoinSociety(society._id)}
                                    >
                                        Join Society
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Societies;
