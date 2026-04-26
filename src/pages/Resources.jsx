import React, { useState } from 'react'

const Resources = () => {
    const [activeCategory, setActiveCategory] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')

    const resources = [
        {
            id: 1,
            title: 'Society Constitution',
            category: 'documents',
            type: 'PDF',
            size: '2.5 MB',
            description: 'Official constitution and bylaws of the society',
            uploadDate: '2024-01-15',
            downloads: 145
        },
        {
            id: 2,
            title: 'Event Planning Guide',
            category: 'guides',
            type: 'PDF',
            size: '1.8 MB',
            description: 'Comprehensive guide for planning and organizing events',
            uploadDate: '2024-01-20',
            downloads: 89
        },
        {
            id: 3,
            title: 'Budget Template',
            category: 'templates',
            type: 'Excel',
            size: '45 KB',
            description: 'Excel template for event budget planning',
            uploadDate: '2024-02-01',
            downloads: 67
        },
        {
            id: 4,
            title: 'Marketing Materials',
            category: 'media',
            type: 'ZIP',
            size: '15.3 MB',
            description: 'Logos, banners, and promotional materials',
            uploadDate: '2024-02-10',
            downloads: 234
        },
        {
            id: 5,
            title: 'Meeting Minutes Template',
            category: 'templates',
            type: 'Word',
            size: '23 KB',
            description: 'Template for documenting meeting minutes',
            uploadDate: '2024-02-15',
            downloads: 45
        },
        {
            id: 6,
            title: 'Photography Guidelines',
            category: 'guides',
            type: 'PDF',
            size: '3.2 MB',
            description: 'Guidelines for event photography and social media',
            uploadDate: '2024-03-01',
            downloads: 78
        }
    ]

    const categories = [
        { id: 'all', name: 'All Resources', icon: '📚' },
        { id: 'documents', name: 'Documents', icon: '📄' },
        { id: 'guides', name: 'Guides', icon: '📖' },
        { id: 'templates', name: 'Templates', icon: '📋' },
        { id: 'media', name: 'Media', icon: '🎨' }
    ]

    const filteredResources = resources.filter(resource => {
        const matchesCategory = activeCategory === 'all' || resource.category === activeCategory
        const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             resource.description.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesCategory && matchesSearch
    })

    const getFileIcon = (type) => {
        switch (type) {
            case 'PDF': return '📕'
            case 'Word': return '📘'
            case 'Excel': return '📗'
            case 'ZIP': return '📦'
            default: return '📄'
        }
    }

    const getCategoryColor = (category) => {
        switch (category) {
            case 'documents': return 'bg-blue-100 text-blue-800'
            case 'guides': return 'bg-green-100 text-green-800'
            case 'templates': return 'bg-yellow-100 text-yellow-800'
            case 'media': return 'bg-purple-100 text-purple-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            + Upload Resource
                        </button>
                    </div>

                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search resources..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:w-96 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    activeCategory === category.id
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                <span className="mr-2">{category.icon}</span>
                                {category.name}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredResources.map((resource) => (
                            <div key={resource.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center">
                                        <span className="text-2xl mr-3">{getFileIcon(resource.type)}</span>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{resource.title}</h3>
                                            <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${getCategoryColor(resource.category)}`}>
                                                {resource.category}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <p className="text-sm text-gray-600 mb-3">{resource.description}</p>
                                
                                <div className="flex justify-between text-xs text-gray-500 mb-3">
                                    <span>📁 {resource.type}</span>
                                    <span>💾 {resource.size}</span>
                                    <span>📅 {resource.uploadDate}</span>
                                </div>
                                
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">⬇️ {resource.downloads} downloads</span>
                                    <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors">
                                        Download
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredResources.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No resources found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Resources
