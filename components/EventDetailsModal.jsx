import React, { useState, useEffect } from 'react'
import axios from 'axios'

const EventDetailsModal = ({ event, onClose, onEventUpdated }) => {
    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        duration: '',
        location: '',
        attendees: '',
        committees: '',
        description: '',
        tag: 'Open to all',
        eventType: 'general'
    })
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')

    useEffect(() => {
        if (event) {
            setFormData({
                title: event.title || '',
                date: event.date || '',
                duration: event.duration || '',
                location: event.location || '',
                attendees: event.attendees || '',
                committees: event.committees || '',
                description: event.description || '',
                tag: event.tag || 'Open to all',
                eventType: event.eventType || 'general'
            })
        }
    }, [event])

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleEdit = () => {
        setIsEditing(true)
        setMessage('')
    }

    const handleCancel = () => {
        setIsEditing(false)
        setMessage('')
        // Reset form data
        if (event) {
            setFormData({
                title: event.title || '',
                date: event.date || '',
                duration: event.duration || '',
                location: event.location || '',
                attendees: event.attendees || '',
                committees: event.committees || '',
                description: event.description || '',
                tag: event.tag || 'Open to all',
                eventType: event.eventType || 'general'
            })
        }
    }

    const handleSave = async () => {
        setLoading(true)
        setMessage('')

        try {
            const response = await axios.put(`http://localhost:3000/events/${event._id}`, formData)
            
            if (response.data.success) {
                setMessage('Event updated successfully!')
                setIsEditing(false)
                if (onEventUpdated) {
                    onEventUpdated(response.data.event)
                }
                setTimeout(() => onClose(), 1500)
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to update event')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this event?')) {
            return
        }

        setLoading(true)
        try {
            const response = await axios.delete(`http://localhost:3000/events/${event._id}`)
            
            if (response.data.success) {
                setMessage('Event deleted successfully!')
                setTimeout(() => {
                    onClose()
                    if (onEventUpdated) {
                        onEventUpdated(null) // Signal deletion
                    }
                }, 1000)
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to delete event')
        } finally {
            setLoading(false)
        }
    }

    if (!event) return null

    const getEventTypeColor = (type) => {
        switch (type) {
            case 'cultural': return 'bg-purple-50 text-purple-700'
            case 'technical': return 'bg-blue-50 text-blue-700'
            case 'sports': return 'bg-green-50 text-green-700'
            case 'academic': return 'bg-yellow-50 text-yellow-700'
            case 'workshop': return 'bg-orange-50 text-orange-700'
            default: return 'bg-gray-50 text-gray-700'
        }
    }

    const getEventTypeLabel = (type) => {
        switch (type) {
            case 'cultural': return '🎭 Cultural'
            case 'technical': return '💻 Technical'
            case 'sports': return '⚽ Sports'
            case 'academic': return '📚 Academic'
            case 'workshop': return '🛠️ Workshop'
            default: return '📅 General'
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900">Event Details</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                <div className="p-6">
                    {message && (
                        <div className={`mb-4 p-3 rounded-lg text-sm ${
                            message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                            {message}
                        </div>
                    )}

                    {!isEditing ? (
                        // View Mode
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 mb-4">
                                <h3 className="text-2xl font-bold text-gray-900">{event.title}</h3>
                                <span className={`rounded-full px-3 py-1 text-sm font-medium ${getEventTypeColor(event.eventType)}`}>
                                    {getEventTypeLabel(event.eventType)}
                                </span>
                                {event.tag && (
                                    <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                                        event.tag === 'Flagship' ? 'bg-purple-50 text-purple-700' :
                                        event.tag === 'Leadership' ? 'bg-blue-50 text-blue-700' :
                                        event.tag === 'Invite only' ? 'bg-red-50 text-red-700' :
                                        'bg-emerald-50 text-emerald-700'
                                    }`}>
                                        {event.tag}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                                    <p className="text-gray-900">{event.date}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                                    <p className="text-gray-900">{event.duration}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                    <p className="text-gray-900">{event.location}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expected Attendees</label>
                                    <p className="text-gray-900">{event.attendees}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Committees</label>
                                    <p className="text-gray-900">{event.committees}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                                    <p className="text-gray-900">{new Date(event.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <p className="text-gray-900">{event.description}</p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleEdit}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Edit Event
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={loading}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Deleting...' : 'Delete Event'}
                                </button>
                                <button
                                    onClick={onClose}
                                    className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    ) : (
                        // Edit Mode
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Title *</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
                                    <input
                                        type="text"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration *</label>
                                    <input
                                        type="text"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expected Attendees</label>
                                    <input
                                        type="text"
                                        name="attendees"
                                        value={formData.attendees}
                                        onChange={handleChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Committees</label>
                                    <input
                                        type="text"
                                        name="committees"
                                        value={formData.committees}
                                        onChange={handleChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Type *</label>
                                    <select
                                        name="eventType"
                                        value={formData.eventType}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="cultural">🎭 Cultural</option>
                                        <option value="technical">💻 Technical</option>
                                        <option value="sports">⚽ Sports</option>
                                        <option value="academic">📚 Academic</option>
                                        <option value="workshop">🛠️ Workshop</option>
                                        <option value="general">📅 General</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Category *</label>
                                    <select
                                        name="tag"
                                        value={formData.tag}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Open to all">Open to all</option>
                                        <option value="Flagship">Flagship</option>
                                        <option value="Leadership">Leadership</option>
                                        <option value="Invite only">Invite only</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows={4}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleSave}
                                    disabled={loading}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    onClick={handleCancel}
                                    className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default EventDetailsModal
