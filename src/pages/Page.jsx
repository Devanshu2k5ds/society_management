import React, { useState, useEffect } from 'react'
import backgroundImage from '../assets/Background.jpg'
import tech from '../assets/tech.png'
import { useLocation } from 'react-router-dom'
import axios from 'axios'
import AddEvent from '../../components/AddEvent'
import EventDetailsModal from '../../components/EventDetailsModal'

const Page = () => {
  const location = useLocation()
  const societyFromForm = location.state?.society
  const eventsFromForm = location.state?.events

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('All events')
  const [eventTypeFilter, setEventTypeFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [availableTags, setAvailableTags] = useState(['All events'])
  const [pagination, setPagination] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showEventModal, setShowEventModal] = useState(false)

  // Fetch available tags on component mount
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await axios.get('http://localhost:3000/events/tags')
        if (response.data.success) {
          setAvailableTags(response.data.tags)
        }
      } catch (err) {
        console.error('Error fetching tags:', err)
      }
    }
    fetchTags()
  }, [])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const params = {
        page: currentPage,
        limit: 10,
        sortBy: 'index',
        sortOrder: 'asc'
      }
      
      if (filter !== 'All events') {
        params.tag = filter
      }
      
      if (eventTypeFilter && eventTypeFilter !== 'all') {
        params.eventType = eventTypeFilter
      }
      
      if (searchTerm.trim()) {
        params.search = searchTerm.trim()
      }

      const response = await axios.get('http://localhost:3000/events', { params })
      
      if (response.data.success) {
        setEvents(response.data.events)
        setPagination(response.data.pagination)
        setError(null)
      }
    } catch (err) {
      console.error('Error fetching events:', err)
      setError('Failed to load events')
      
      // Fallback to form events if available
      if (eventsFromForm && eventsFromForm.length > 0) {
        const fallbackEvents = eventsFromForm.map((event, index) => ({
          _id: `fallback-${index}`,
          title: event.name || `Event ${index + 1}`,
          date: '',
          duration: '',
          location: '',
          attendees: '',
          committees: '',
          description: event.description || '',
          tag: 'Open to all'
        }))
        setEvents(fallbackEvents)
      }
    } finally {
      setLoading(false)
    }
  }

  // Fetch events whenever filter, search, or page changes
  useEffect(() => {
    fetchEvents()
  }, [filter, eventTypeFilter, searchTerm, currentPage, eventsFromForm])

  // Refresh events when a new event is added
  const handleEventAdded = (newEvent) => {
    fetchEvents()
  }

  // Handle viewing event details
  const handleViewDetails = (event) => {
    setSelectedEvent(event)
    setShowEventModal(true)
  }

  // Handle event updates
  const handleEventUpdated = (updatedEvent) => {
    if (updatedEvent === null) {
      // Event was deleted
      fetchEvents()
    } else {
      // Event was updated
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event._id === updatedEvent._id ? updatedEvent : event
        )
      )
    }
  }

  // Close modal
  const handleCloseModal = () => {
    setShowEventModal(false)
    setSelectedEvent(null)
  }

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-8 px-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-lg overflow-hidden flex flex-col">
        <div className="relative h-48">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-90"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="relative z-10 h-full flex items-center px-6 sm:px-8 gap-4 sm:gap-6 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent">
            <img
              src={tech}
              alt="Society cover"
              className="hidden sm:block w-32 h-32 sm:w-40 sm:h-40 rounded-2xl object-cover border border-white/40 shadow-lg"
            />
            <div className="text-white">
              <p className="text-[11px] uppercase tracking-[0.2em] mb-1 opacity-80">Society overview</p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-1">
                {societyFromForm?.name || 'Alpha Society'}
              </h1>
              <p className="text-xs sm:text-sm md:text-base max-w-xl text-slate-100/90">
                {societyFromForm?.desc || (
                  <>
                    A community of innovators and learners. Join us for workshops, talks and networking
                    opportunities throughout the year.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col md:flex-row">
          <aside className="w-full md:w-72 border-t md:border-t-0 md:border-r border-slate-100 bg-slate-50/60 p-5 sm:p-6 space-y-8">
            <div>
              <p className="text-[11px] font-medium text-slate-500 mb-3 tracking-wide">Navigation</p>
              <div className="space-y-2">
                <button className="w-full rounded-xl bg-slate-900 text-white text-xs sm:text-sm py-2.5 px-3 text-left">
                  Overview
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 py-2.5 px-3 text-left">
                  Upcoming events
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 py-2.5 px-3 text-left">
                  Members
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 py-2.5 px-3 text-left">
                  Resources
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 py-2.5 px-3 text-left">
                  Settings
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500 mb-3 tracking-wide">Recent highlights</p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>New mentorship program launched for first-year members.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>Collaboration announced with the Innovation Lab.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span>Annual conference registrations crossed 90% capacity.</span>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500 mb-3 tracking-wide">Member engagement</p>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Active members</span>
                    <span>124</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-3/4 bg-emerald-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Event attendance</span>
                    <span>87%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-4/5 bg-sky-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>New members</span>
                    <span>32</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-1/2 bg-amber-500" />
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 p-5 sm:p-8">
            <div className="space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">Upcoming events</h2>
                <div className="flex gap-2">
                  <select 
                    value={eventTypeFilter}
                    onChange={(e) => {
                      setEventTypeFilter(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] sm:text-xs md:text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="all">All Types</option>
                    <option value="cultural">🎭 Cultural</option>
                    <option value="technical">💻 Technical</option>
                    <option value="sports">⚽ Sports</option>
                    <option value="academic">📚 Academic</option>
                    <option value="workshop">🛠️ Workshop</option>
                    <option value="general">📅 General</option>
                  </select>
                  <select 
                    value={filter}
                    onChange={(e) => {
                      setFilter(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] sm:text-xs md:text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    {availableTags.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                      setCurrentPage(1)
                    }}
                    placeholder="Search events by title, description, location, or type..."
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setCurrentPage(1)
                  }}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Clear Search
                </button>
              </div>
            </div>

            <AddEvent onEventAdded={handleEventAdded} societyId={societyFromForm?.id} />

            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-2">{error}</p>
                  <button 
                    onClick={() => window.location.reload()}
                    className="text-blue-600 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : events.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-600">
                    {searchTerm ? `No events found for "${searchTerm}"` : 'No events found'}
                  </p>
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="mt-2 text-blue-600 hover:underline text-sm"
                    >
                      Clear search to see all events
                    </button>
                  )}
                </div>
              ) : (
                events.map((event) => (
                  <div
                    key={event._id || event.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6"
                  >
                    <div className="flex gap-4 sm:gap-5 flex-1">
                      <div className="hidden sm:block w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-slate-200 flex-shrink-0">
                        <img
                          src={tech}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base md:text-lg font-semibold text-slate-900">
                            {event.title}
                          </h3>
                          {event.eventType && (
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-medium ${
                              event.eventType === 'cultural' ? 'bg-purple-50 text-purple-700' :
                              event.eventType === 'technical' ? 'bg-blue-50 text-blue-700' :
                              event.eventType === 'sports' ? 'bg-green-50 text-green-700' :
                              event.eventType === 'academic' ? 'bg-yellow-50 text-yellow-700' :
                              event.eventType === 'workshop' ? 'bg-orange-50 text-orange-700' :
                              'bg-gray-50 text-gray-700'
                            }`}>
                              {event.eventType === 'cultural' ? '🎭 Cultural' :
                               event.eventType === 'technical' ? '💻 Technical' :
                               event.eventType === 'sports' ? '⚽ Sports' :
                               event.eventType === 'academic' ? '📚 Academic' :
                               event.eventType === 'workshop' ? '🛠️ Workshop' :
                               '📅 General'}
                            </span>
                          )}
                          {event.tag && (
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-medium ${
                              event.tag === 'Flagship' ? 'bg-purple-50 text-purple-700' :
                              event.tag === 'Leadership' ? 'bg-blue-50 text-blue-700' :
                              event.tag === 'Invite only' ? 'bg-red-50 text-red-700' :
                              'bg-emerald-50 text-emerald-700'
                            }`}>
                              {event.tag}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] sm:text-xs md:text-sm text-slate-600">
                          <span>{event.date}</span>
                          <span>{event.duration}</span>
                          <span>{event.location}</span>
                        </div>
                        <p className="text-[11px] sm:text-xs md:text-sm text-slate-600">
                          {event.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col justify-between items-start sm:items-end gap-3 text-[11px] sm:text-xs md:text-sm text-slate-600">
                      <div className="space-y-1 sm:text-right">
                        <p>{event.attendees}</p>
                        <p>{event.committees}</p>
                      </div>
                      <button 
                        onClick={() => handleViewDetails(event)}
                        className="rounded-full bg-slate-900 text-white px-3 py-1.5 text-[11px] sm:text-xs md:text-sm hover:bg-slate-800 transition-colors"
                      >
                        View details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-6 flex justify-center items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={!pagination.hasPrev}
                  className={`rounded-full border px-4 py-2 text-[11px] sm:text-xs md:text-sm transition-colors ${
                    pagination.hasPrev 
                      ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm' 
                      : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Previous
                </button>
                <span className="text-[11px] sm:text-xs md:text-sm text-slate-600 px-3">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                  disabled={!pagination.hasNext}
                  className={`rounded-full border px-4 py-2 text-[11px] sm:text-xs md:text-sm transition-colors ${
                    pagination.hasNext 
                      ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm' 
                      : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Next
                </button>
              </div>
            )}

            {societyFromForm && (
              <div className="mt-10 rounded-2xl border border-slate-100 bg-slate-50/60 p-5 sm:p-6 space-y-2">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-slate-900">
                  Society details
                </h3>
                {societyFromForm.proff && (
                  <p className="text-[11px] sm:text-xs md:text-sm text-slate-600">
                    <span className="font-medium">Professors: </span>
                    {societyFromForm.proff}
                  </p>
                )}
                {societyFromForm.exbo && (
                  <p className="text-[11px] sm:text-xs md:text-sm text-slate-600">
                    <span className="font-medium">Executive members: </span>
                    {societyFromForm.exbo}
                  </p>
                )}
              </div>
            )}

            <footer className="mt-10 border-t border-slate-100 pt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-[11px] sm:text-xs md:text-sm text-slate-500">
              <div className="space-y-1">
                <p className="font-medium text-slate-700">{societyFromForm?.name || 'Society XYZ Society'}</p>
                <p>Established in 2020</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-slate-700">About</p>
                <p>Mission</p>
                <p>Events</p>
                <p>Resources</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-slate-700">Community</p>
                <p>Join as a member</p>
                <p>Become a mentor</p>
                <p>Volunteer</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-slate-700">Connect with us</p>
                <p>Website</p>
                <p>Facebook Instagram LinkedIn</p>
                <p>Email newsletter</p>
              </div>
            </footer>
          </main>
        </div>
      </div>

      {/* Event Details Modal */}
      {showEventModal && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={handleCloseModal}
          onEventUpdated={handleEventUpdated}
        />
      )}
    </div>
  )
}

export default Page
