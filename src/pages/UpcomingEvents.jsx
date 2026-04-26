import React, { useState, useEffect } from 'react'
import axios from 'axios'

const UpcomingEvents = () => {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all')

    useEffect(() => {
        fetchEvents()
    }, [])

    const fetchEvents = async () => {
        try {
            const response = await axios.get('http://localhost:3000/events')
            if (response.data.success) {
                setEvents(response.data.events)
            }
        } catch (error) {
            console.error('Error fetching events:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredEvents = filter === 'all' 
        ? events 
        : events.filter(event => event.eventType === filter)

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-6">Upcoming Events</h1>
                    
                    <div className="mb-6">
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">All Events</option>
                            <option value="cultural">Cultural</option>
                            <option value="technical">Technical</option>
                            <option value="sports">Sports</option>
                            <option value="academic">Academic</option>
                            <option value="workshop">Workshop</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredEvents.map((event) => (
                            <div key={event._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                        event.eventType === 'cultural' ? 'bg-purple-100 text-purple-800' :
                                        event.eventType === 'technical' ? 'bg-blue-100 text-blue-800' :
                                        event.eventType === 'sports' ? 'bg-green-100 text-green-800' :
                                        event.eventType === 'academic' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {event.eventType || 'General'}
                                    </span>
                                </div>
                                
                                <div className="space-y-2 text-sm text-gray-600">
                                    <p>📅 {event.date}</p>
                                    <p>⏰ {event.duration}</p>
                                    <p>📍 {event.location}</p>
                                    <p>👥 {event.attendees}</p>
                                </div>
                                
                                <p className="mt-3 text-gray-700 text-sm">{event.description}</p>
                                
                                <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                    Register
                                </button>
                            </div>
                        ))}
                    </div>

                    {filteredEvents.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No events found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default UpcomingEvents
