import React, { useState, useEffect } from 'react'
import axios from 'axios'

const Members = () => {
    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchMembers()
    }, [])

    const fetchMembers = async () => {
        try {
            // Simulate fetching members - in real app, this would be an API call
            const mockMembers = [
                { id: 1, name: 'John Doe', email: 'john@example.com', role: 'President', joined: '2023-01-15' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Vice President', joined: '2023-01-20' },
                { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Treasurer', joined: '2023-02-01' },
                { id: 4, name: 'Sarah Williams', email: 'sarah@example.com', role: 'Secretary', joined: '2023-02-15' },
                { id: 5, name: 'Tom Brown', email: 'tom@example.com', role: 'Member', joined: '2023-03-01' },
                { id: 6, name: 'Emily Davis', email: 'emily@example.com', role: 'Member', joined: '2023-03-15' },
            ]
            setMembers(mockMembers)
        } catch (error) {
            console.error('Error fetching members:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredMembers = members.filter(member =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.role.toLowerCase().includes(searchTerm.toLowerCase())
    )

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
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-gray-900">Society Members</h1>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            + Add Member
                        </button>
                    </div>

                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search members by name, email, or role..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:w-96 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMembers.map((member) => (
                            <div key={member.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <div className="flex items-center mb-3">
                                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="font-semibold text-gray-900">{member.name}</h3>
                                        <p className="text-sm text-gray-600">{member.email}</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Role:</span>
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            member.role === 'President' ? 'bg-purple-100 text-purple-800' :
                                            member.role === 'Vice President' ? 'bg-blue-100 text-blue-800' :
                                            member.role === 'Treasurer' ? 'bg-green-100 text-green-800' :
                                            member.role === 'Secretary' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {member.role}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Joined:</span>
                                        <span className="text-gray-900">{member.joined}</span>
                                    </div>
                                </div>
                                
                                <div className="mt-4 flex gap-2">
                                    <button className="flex-1 bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700 transition-colors">
                                        View Profile
                                    </button>
                                    <button className="flex-1 border border-gray-300 text-gray-700 py-1 rounded text-sm hover:bg-gray-50 transition-colors">
                                        Contact
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredMembers.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No members found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Members
