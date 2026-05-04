import React, { useState } from 'react'
import axios from 'axios'

const AddEvent = ({ onEventAdded, societyId }) => {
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
    const [showForm, setShowForm] = useState(false)
    const [availableSocieties, setAvailableSocieties] = useState([])
    const [selectedSocietyId, setSelectedSocietyId] = useState(societyId || '')

    // Fetch available societies when component mounts
    React.useEffect(() => {
        fetchSocieties()
    }, [])

    const fetchSocieties = async () => {
        try {
            const response = await axios.get('http://localhost:3000/societies')
            if (response.data.success) {
                setAvailableSocieties(response.data.societies)
                // Auto-select first society if none selected
                if (!selectedSocietyId && response.data.societies.length > 0) {
                    setSelectedSocietyId(response.data.societies[0]._id)
                }
            }
        } catch (error) {
            console.error('Error fetching societies:', error)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        try {
            // Get current user from localStorage
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (!currentUser._id) {
                setMessage('Please login to create an event');
                setLoading(false);
                return;
            }

            const response = await axios.post('http://localhost:3000/events', {
                ...formData,
                societyId: selectedSocietyId, // Use real society ID
                organizerId: currentUser._id // Add required organizerId
            })

            if (response.data.success) {
                setMessage('Event added successfully!')
                setFormData({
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
                setShowForm(false)
                if (onEventAdded) {
                    onEventAdded(response.data.event)
                }
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to add event')
        } finally {
            setLoading(false)
        }
    }

    if (!showForm) {
        return (
            <div className="mb-6">
                <button
                    onClick={() => setShowForm(true)}
                    className="rounded-full bg-slate-900 text-white px-4 py-2 text-sm hover:bg-slate-800 transition-colors"
                >
                    + Add New Event
                </button>
            </div>
        )
    }

    return (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Add New Event</h3>
                <button
                    onClick={() => setShowForm(false)}
                    className="text-slate-500 hover:text-slate-700"
                >
                    ✕
                </button>
            </div>

            {message && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                    message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Event Title *
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="Enter event title"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Society *
                        </label>
                        <select
                            value={selectedSocietyId}
                            onChange={(e) => setSelectedSocietyId(e.target.value)}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                        >
                            <option value="">Select a society</option>
                            {availableSocieties.map(society => (
                                <option key={society._id} value={society._id}>
                                    {society.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Date & Time *
                        </label>
                        <input
                            type="text"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="e.g., Sat, 24 Aug 10:00 AM"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Duration *
                        </label>
                        <input
                            type="text"
                            name="duration"
                            value={formData.duration}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="e.g., 2 hours, All day"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Location *
                        </label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="e.g., Main auditorium"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Expected Attendees
                        </label>
                        <input
                            type="text"
                            name="attendees"
                            value={formData.attendees}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="e.g., 50 registrations"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Committees
                        </label>
                        <input
                            type="text"
                            name="committees"
                            value={formData.committees}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                            placeholder="e.g., 3 committees"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Event Type *
                        </label>
                        <select
                            name="eventType"
                            value={formData.eventType}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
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
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Event Category *
                        </label>
                        <select
                            name="tag"
                            value={formData.tag}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                        >
                            <option value="Open to all">Open to all</option>
                            <option value="Flagship">Flagship</option>
                            <option value="Leadership">Leadership</option>
                            <option value="Invite only">Invite only</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Description *
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={3}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                        placeholder="Describe your event..."
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-full bg-slate-900 text-white px-6 py-2 text-sm hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Adding...' : 'Add Event'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="rounded-full border border-slate-300 bg-white text-slate-700 px-6 py-2 text-sm hover:bg-slate-50 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default AddEvent
