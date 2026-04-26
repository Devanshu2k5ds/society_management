import React, { useState } from 'react'
import axios from 'axios'

const MongoDBTopicsDemo = () => {
    const [activeTab, setActiveTab] = useState('crud')
    const [results, setResults] = useState(null)
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [updateOperation, setUpdateOperation] = useState('$set')
    const [updateValue, setUpdateValue] = useState('')
    const [selectedEventId, setSelectedEventId] = useState('')

    const topics = [
        { id: 'crud', name: 'CRUD Operations', icon: '🔄' },
        { id: 'nested', name: 'Nested Documents', icon: '📁' },
        { id: 'embedded', name: 'Embedded Docs & Arrays', icon: '🗂️' },
        { id: 'update', name: 'Update Operators', icon: '⚡' },
        { id: 'array', name: 'Array Operations', icon: '📋' },
        { id: 'indexing', name: 'Indexing', icon: '🔍' },
        { id: 'advanced-indexing', name: 'Advanced Indexing', icon: '🎯' },
        { id: 'sharding', name: 'Sharding', icon: '🔗' },
        { id: 'text-search', name: 'Full-Text Search', icon: '🔎' },
        { id: 'aggregation', name: 'Aggregation Pipeline', icon: '📊' }
    ]

    const handleDemo = async (endpoint, data = {}) => {
        setLoading(true)
        setResults(null)
        
        try {
            const response = await axios({
                method: data.method || 'GET',
                url: `http://localhost:3000/demo/${endpoint}`,
                data: data.body
            })
            
            setResults(response.data)
        } catch (error) {
            setResults({
                success: false,
                error: error.response?.data?.error || error.message
            })
        } finally {
            setLoading(false)
        }
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'crud':
                return (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">CRUD Operations</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Demonstrates Create, Read, Update, Delete operations in MongoDB
                            </p>
                            <button
                                onClick={() => handleDemo('crud')}
                                disabled={loading}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Running...' : 'Run CRUD Demo'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'nested':
                return (
                    <div className="space-y-4">
                        <div className="bg-green-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Nested Documents</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Creates documents with nested objects and arrays
                            </p>
                            <button
                                onClick={() => handleDemo('nested', { method: 'POST' })}
                                disabled={loading}
                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Nested Document'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Nested Event Created:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'embedded':
                return (
                    <div className="space-y-4">
                        <div className="bg-indigo-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Embedded Documents & Arrays</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Complete CRUD operations with embedded documents and arrays
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                                <button
                                    onClick={() => handleDemo('embedded/create', { method: 'POST' })}
                                    disabled={loading}
                                    className="bg-indigo-600 text-white px-3 py-2 rounded text-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {loading ? 'Creating...' : 'Create User'}
                                </button>
                                <button
                                    onClick={() => handleDemo('embedded/find')}
                                    disabled={loading}
                                    className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? 'Finding...' : 'Find Operations'}
                                </button>
                                <button
                                    onClick={() => {
                                        const userId = results?.data?.userId || 'demo-user-id';
                                        handleDemo(`embedded/update/${userId}`, { method: 'PUT' });
                                    }}
                                    disabled={loading || !results?.data?.userId}
                                    className="bg-yellow-600 text-white px-3 py-2 rounded text-sm hover:bg-yellow-700 disabled:opacity-50"
                                >
                                    {loading ? 'Updating...' : 'Update User'}
                                </button>
                                <button
                                    onClick={() => {
                                        const userId = results?.data?.userId || 'demo-user-id';
                                        handleDemo(`embedded/delete/${userId}`, { method: 'DELETE' });
                                    }}
                                    disabled={loading || !results?.data?.userId}
                                    className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 disabled:opacity-50"
                                >
                                    {loading ? 'Deleting...' : 'Array Delete'}
                                </button>
                                <button
                                    onClick={() => handleDemo('embedded/aggregation')}
                                    disabled={loading}
                                    className="bg-purple-600 text-white px-3 py-2 rounded text-sm hover:bg-purple-700 disabled:opacity-50"
                                >
                                    {loading ? 'Processing...' : 'Aggregation'}
                                </button>
                                <button
                                    onClick={() => {
                                        const userId = results?.data?.userId || 'demo-user-id';
                                        handleDemo(`embedded/arrays/${userId}`, { method: 'POST' });
                                    }}
                                    disabled={loading || !results?.data?.userId}
                                    className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50"
                                >
                                    {loading ? 'Processing...' : 'Array Ops'}
                                </button>
                            </div>
                            <button
                                onClick={() => handleDemo('embedded/complete', { method: 'POST' })}
                                disabled={loading}
                                className="w-full bg-indigo-700 text-white px-4 py-2 rounded hover:bg-indigo-800 disabled:opacity-50"
                            >
                                {loading ? 'Running...' : '🚀 Run Complete Demo'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded max-h-96">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'update':
                return (
                    <div className="space-y-4">
                        <div className="bg-yellow-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Update Operators</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Test MongoDB update operators like $set, $push, $pull, etc.
                            </p>
                            <div className="space-y-2 mb-4">
                                <input
                                    type="text"
                                    placeholder="Event ID"
                                    value={selectedEventId}
                                    onChange={(e) => setSelectedEventId(e.target.value)}
                                    className="w-full border rounded px-3 py-2 text-sm"
                                />
                                <select
                                    value={updateOperation}
                                    onChange={(e) => setUpdateOperation(e.target.value)}
                                    className="w-full border rounded px-3 py-2 text-sm"
                                >
                                    <option value="$set">$set - Set field value</option>
                                    <option value="$push">$push - Add to array</option>
                                    <option value="$pull">$pull - Remove from array</option>
                                    <option value="$addToSet">$addToSet - Add unique to array</option>
                                    <option value="$inc">$inc - Increment number</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Value"
                                    value={updateValue}
                                    onChange={(e) => setUpdateValue(e.target.value)}
                                    className="w-full border rounded px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                onClick={() => handleDemo(`update-operators/${selectedEventId}`, {
                                    method: 'PUT',
                                    body: { operation: updateOperation, value: updateValue }
                                })}
                                disabled={loading || !selectedEventId || !updateValue}
                                className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:opacity-50"
                            >
                                {loading ? 'Updating...' : 'Apply Update Operator'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Update Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'array':
                return (
                    <div className="space-y-4">
                        <div className="bg-purple-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Array Operations</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Query and manipulate arrays in MongoDB documents
                            </p>
                            <button
                                onClick={() => handleDemo('array-operations')}
                                disabled={loading}
                                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
                            >
                                {loading ? 'Analyzing...' : 'Analyze Array Operations'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Array Analysis:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'indexing':
                return (
                    <div className="space-y-4">
                        <div className="bg-indigo-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Basic Indexing</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Create indexes for improved query performance
                            </p>
                            <button
                                onClick={() => handleDemo('indexing', { method: 'POST' })}
                                disabled={loading}
                                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Indexes'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Index Information:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'advanced-indexing':
                return (
                    <div className="space-y-4">
                        <div className="bg-red-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Advanced Indexing</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Sparse, unique, and TTL indexes
                            </p>
                            <div className="space-y-2 mb-4">
                                <select id="indexType" className="w-full border rounded px-3 py-2 text-sm">
                                    <option value="sparse">Sparse Index</option>
                                    <option value="unique">Unique Index</option>
                                    <option value="ttl">TTL Index</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Field name (e.g., title)"
                                    defaultValue="title"
                                    className="w-full border rounded px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                onClick={() => {
                                    const indexType = document.getElementById('indexType').value
                                    const field = document.querySelector('input[placeholder="Field name"]').value
                                    handleDemo('advanced-indexing', {
                                        method: 'POST',
                                        body: { indexType, field }
                                    })
                                }}
                                disabled={loading}
                                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Advanced Index'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Advanced Index Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'sharding':
                return (
                    <div className="space-y-4">
                        <div className="bg-teal-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Sharding Concepts</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Learn about MongoDB sharding strategies and concepts
                            </p>
                            <button
                                onClick={() => handleDemo('sharding')}
                                disabled={loading}
                                className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 disabled:opacity-50"
                            >
                                {loading ? 'Loading...' : 'Load Sharding Info'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Sharding Information:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'text-search':
                return (
                    <div className="space-y-4">
                        <div className="bg-orange-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Full-Text Search</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Search across event titles, descriptions, and tags
                            </p>
                            <div className="space-y-2 mb-4">
                                <input
                                    type="text"
                                    placeholder="Search query (e.g., workshop, tech, conference)"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full border rounded px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                onClick={() => handleDemo(`text-search?query=${encodeURIComponent(searchQuery)}`)}
                                disabled={loading || !searchQuery}
                                className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 disabled:opacity-50"
                            >
                                {loading ? 'Searching...' : 'Search Events'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Search Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            case 'aggregation':
                return (
                    <div className="space-y-4">
                        <div className="bg-pink-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Aggregation Pipeline</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Data analysis using MongoDB aggregation framework
                            </p>
                            <button
                                onClick={() => handleDemo('aggregation')}
                                disabled={loading}
                                className="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-700 disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : 'Run Aggregation'}
                            </button>
                        </div>
                        {results && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Aggregation Results:</h4>
                                <pre className="text-xs overflow-auto bg-white p-2 rounded">
                                    {JSON.stringify(results, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )

            default:
                return null
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
                        <h1 className="text-2xl font-bold mb-2">MongoDB Topics Demonstration</h1>
                        <p className="text-green-100">
                            Interactive examples of MongoDB concepts integrated into your society management system
                        </p>
                    </div>

                    <div className="p-6">
                        <div className="flex flex-wrap gap-2 mb-6">
                            {topics.map((topic) => (
                                <button
                                    key={topic.id}
                                    onClick={() => setActiveTab(topic.id)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                        activeTab === topic.id
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <span className="mr-2">{topic.icon}</span>
                                    {topic.name}
                                </button>
                            ))}
                        </div>

                        <div className="min-h-[400px]">
                            {renderContent()}
                        </div>
                    </div>
                </div>

                <div className="mt-6 bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold mb-4">📚 Topics Covered</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="text-blue-600">🔄</span>
                                <span><strong>CRUD Operations:</strong> Create, Read, Update, Delete</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-600">📁</span>
                                <span><strong>Nested Documents:</strong> Embedded objects & arrays</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-indigo-600">🗂️</span>
                                <span><strong>Embedded Docs & Arrays:</strong> Complex data structures</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-yellow-600">⚡</span>
                                <span><strong>Update Operators:</strong> $set, $push, $pull, etc.</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="text-purple-600">📋</span>
                                <span><strong>Array Operations:</strong> Query & manipulate arrays</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-indigo-600">🔍</span>
                                <span><strong>Indexing:</strong> Performance optimization</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-red-600">🎯</span>
                                <span><strong>Advanced Indexing:</strong> Sparse, Unique, TTL</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="text-teal-600">🔗</span>
                                <span><strong>Sharding:</strong> Horizontal scaling</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-orange-600">🔎</span>
                                <span><strong>Full-Text Search:</strong> Text indexing & search</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-pink-600">📊</span>
                                <span><strong>Aggregation:</strong> Data analysis pipeline</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MongoDBTopicsDemo
