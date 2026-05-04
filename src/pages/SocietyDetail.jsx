import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SocietyDetail.css';

const SocietyDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [society, setSociety] = useState(null);
    const [societyEvents, setSocietyEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchSocietyDetails();
        fetchSocietyEvents();
    }, [id]);

    const fetchSocietyDetails = async () => {
        try {
            const response = await axios.get(`http://localhost:3000/societies/${id}`);
            if (response.data.success) {
                setSociety(response.data.society);
            }
        } catch (err) {
            setError('Failed to fetch society details');
        } finally {
            setLoading(false);
        }
    };

    const fetchSocietyEvents = async () => {
        try {
            const response = await axios.get(`http://localhost:3000/events?societyId=${id}`);
            if (response.data.success) {
                setSocietyEvents(response.data.events);
            }
        } catch (err) {
            console.error('Failed to fetch society events:', err);
        }
    };

    const handleJoinSociety = async () => {
        try {
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (!currentUser._id) {
                setError('Please login to join this society');
                return;
            }

            await axios.post(`http://localhost:3000/societies/${id}/join`, {
                userId: currentUser._id
            });

            // Refresh society details
            fetchSocietyDetails();
            alert('Successfully joined the society!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to join society');
        }
    };

    const handleLeaveSociety = async () => {
        try {
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (!currentUser._id) {
                setError('Please login to leave this society');
                return;
            }

            await axios.post(`http://localhost:3000/societies/${id}/leave`, {
                userId: currentUser._id
            });

            // Refresh society details
            fetchSocietyDetails();
            alert('Successfully left the society!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to leave society');
        }
    };

    const getCategoryIcon = (category) => {
        const icons = {
            technical: '💻',
            cultural: '🎭',
            sports: '⚽',
            academic: '📚',
            professional: '💼',
            social: '🤝'
        };
        return icons[category] || '🏛️';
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

    const isUserMember = () => {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        return society?.members?.some(member => 
            member.user._id === currentUser._id
        );
    };

    const getUserRole = () => {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const member = society?.members?.find(member => 
            member.user._id === currentUser._id
        );
        return member?.role;
    };

    if (loading) {
        return (
            <div className="society-detail-loading">
                <div className="loading-spinner"></div>
                <p>Loading society details...</p>
            </div>
        );
    }

    if (!society) {
        return (
            <div className="society-not-found">
                <h2>Society Not Found</h2>
                <p>The society you're looking for doesn't exist.</p>
                <button onClick={() => navigate('/societies')}>
                    Back to Societies
                </button>
            </div>
        );
    }

    return (
        <div className="society-detail-container">
            <div className="society-detail-header">
                <div className="header-background" style={{ backgroundColor: getCategoryColor(society.category) }}>
                    <div className="header-content">
                        <button 
                            className="back-btn"
                            onClick={() => navigate('/societies')}
                        >
                            ← Back to Societies
                        </button>
                        
                        <div className="society-title-section">
                            <div className="society-icon-large">
                                {getCategoryIcon(society.category)}
                            </div>
                            <div className="society-title-info">
                                <h1>{society.name}</h1>
                                <div className="society-category-badge">
                                    {society.category.charAt(0).toUpperCase() + society.category.slice(1)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="society-detail-content">
                <div className="society-sidebar">
                    <div className="society-info-card">
                        <h3>Society Information</h3>
                        
                        <div className="info-item">
                            <span className="info-label">Category</span>
                            <span className="info-value">
                                {getCategoryIcon(society.category)} {society.category.charAt(0).toUpperCase() + society.category.slice(1)}
                            </span>
                        </div>

                        <div className="info-item">
                            <span className="info-label">President</span>
                            <span className="info-value">{society.president?.name}</span>
                        </div>

                        <div className="info-item">
                            <span className="info-label">Members</span>
                            <span className="info-value">{society.members?.length || 0}</span>
                        </div>

                        <div className="info-item">
                            <span className="info-label">Events</span>
                            <span className="info-value">{societyEvents.length}</span>
                        </div>

                        {society.contactInfo?.email && (
                            <div className="info-item">
                                <span className="info-label">Email</span>
                                <span className="info-value">{society.contactInfo.email}</span>
                            </div>
                        )}

                        {society.contactInfo?.location && (
                            <div className="info-item">
                                <span className="info-label">Location</span>
                                <span className="info-value">📍 {society.contactInfo.location}</span>
                            </div>
                        )}

                        <div className="society-actions">
                            {!isUserMember() ? (
                                <button 
                                    className="join-society-btn"
                                    onClick={handleJoinSociety}
                                >
                                    Join Society
                                </button>
                            ) : (
                                <div className="member-actions">
                                    <div className="member-badge">
                                        {getUserRole()?.charAt(0).toUpperCase() + getUserRole()?.slice(1)}
                                    </div>
                                    <button 
                                        className="leave-society-btn"
                                        onClick={handleLeaveSociety}
                                    >
                                        Leave Society
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {society.tags && society.tags.length > 0 && (
                        <div className="society-tags-card">
                            <h3>Tags</h3>
                            <div className="tags-container">
                                {society.tags.map((tag, index) => (
                                    <span key={index} className="society-tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="society-main-content">
                    <div className="content-tabs">
                        <button 
                            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            Overview
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`}
                            onClick={() => setActiveTab('members')}
                        >
                            Members ({society.members?.length || 0})
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
                            onClick={() => setActiveTab('events')}
                        >
                            Events ({societyEvents.length})
                        </button>
                    </div>

                    <div className="tab-content">
                        {activeTab === 'overview' && (
                            <div className="overview-content">
                                <div className="description-section">
                                    <h3>About</h3>
                                    <p>{society.description}</p>
                                </div>

                                <div className="stats-section">
                                    <h3>Statistics</h3>
                                    <div className="stats-grid">
                                        <div className="stat-card">
                                            <div className="stat-number">{society.members?.length || 0}</div>
                                            <div className="stat-label">Total Members</div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-number">{societyEvents.length}</div>
                                            <div className="stat-label">Total Events</div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-number">
                                                {new Date(society.createdAt).toLocaleDateString()}
                                            </div>
                                            <div className="stat-label">Founded</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'members' && (
                            <div className="members-content">
                                <h3>Society Members</h3>
                                <div className="members-grid">
                                    {society.members?.map((member, index) => (
                                        <div key={index} className="member-card">
                                            <div className="member-avatar">
                                                {member.user?.name?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div className="member-info">
                                                <div className="member-name">{member.user?.name}</div>
                                                <div className="member-email">{member.user?.email}</div>
                                                <div className="member-role">
                                                    {member.role?.charAt(0).toUpperCase() + member.role?.slice(1)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'events' && (
                            <div className="events-content">
                                <h3>Society Events</h3>
                                {societyEvents.length === 0 ? (
                                    <div className="no-events">
                                        <p>No events scheduled yet.</p>
                                    </div>
                                ) : (
                                    <div className="events-list">
                                        {societyEvents.map((event, index) => (
                                            <div key={index} className="event-card">
                                                <div className="event-date">
                                                    {new Date(event.date).toLocaleDateString()}
                                                </div>
                                                <div className="event-info">
                                                    <h4>{event.title}</h4>
                                                    <p>{event.description}</p>
                                                    <div className="event-meta">
                                                        <span>📍 {event.location}</span>
                                                        <span>⏱️ {event.duration}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SocietyDetail;
