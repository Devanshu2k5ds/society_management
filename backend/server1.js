import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';

// ─── COMBINED MONGODB FUNCTIONALITY ───────────────────────────────────────────────

// Enhanced User Schema with Embedded Documents and Arrays
const enhancedUserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    personalInfo: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        dateOfBirth: Date,
        phoneNumber: String,
        address: {
            street: String,
            city: String,
            state: String,
            zipCode: String,
            country: { type: String, default: 'USA' }
        },
        emergencyContact: {
            name: String,
            relationship: String,
            phoneNumber: String
        }
    },
    academics: [{
        degree: String,
        institution: String,
        year: Number,
        gpa: Number,
        specialization: String
    }],
    skills: [{
        name: { type: String, required: true },
        level: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'], default: 'intermediate' },
        yearsOfExperience: { type: Number, default: 0 },
        certifications: [{
            name: String,
            issuer: String,
            date: Date,
            expiryDate: Date
        }]
    }],
    societyMembership: {
        memberSince: { type: Date, default: Date.now },
        role: { type: String, enum: ['member', 'executive', 'president', 'treasurer', 'secretary'], default: 'member' },
        committees: [String],
        contributions: [{
            type: { type: String, enum: ['event', 'workshop', 'competition', 'other'] },
            title: String,
            date: Date,
            description: String,
            impact: String
        }]
    },
    eventHistory: [{
        eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
        eventName: String,
        role: { type: String, enum: ['participant', 'organizer', 'volunteer', 'speaker'] },
        date: Date,
        feedback: {
            rating: { type: Number, min: 1, max: 5 },
            comments: String,
            suggestions: String
        },
        achievements: [String]
    }],
    socialMedia: [{
        platform: { type: String, enum: ['linkedin', 'twitter', 'github', 'instagram', 'facebook'] },
        url: String,
        handle: String,
        verified: { type: Boolean, default: false }
    }],
    preferences: {
        notifications: {
            email: { type: Boolean, default: true },
            sms: { type: Boolean, default: false },
            push: { type: Boolean, default: true }
        },
        privacy: {
            profileVisibility: { type: String, enum: ['public', 'members', 'private'], default: 'members' },
            showContactInfo: { type: Boolean, default: false },
            showAcademics: { type: Boolean, default: true }
        },
        interests: [String]
    }
}, { timestamps: true });

// MongoDB Topics Demo Classes
class MongoDBTopicsDemo {
    
    static async createEnhancedUser(userData) {
        try {
            const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
            
            const user = new EnhancedUser({
                name: userData.name,
                email: userData.email,
                personalInfo: {
                    firstName: userData.firstName || 'John',
                    lastName: userData.lastName || 'Doe',
                    dateOfBirth: userData.dateOfBirth || new Date('2000-01-01'),
                    phoneNumber: userData.phoneNumber || '+1234567890',
                    address: {
                        street: userData.street || '123 Main St',
                        city: userData.city || 'New York',
                        state: userData.state || 'NY',
                        zipCode: userData.zipCode || '10001',
                        country: userData.country || 'USA'
                    },
                    emergencyContact: {
                        name: userData.emergencyName || 'Jane Doe',
                        relationship: userData.relationship || 'Spouse',
                        phoneNumber: userData.emergencyPhone || '+0987654321'
                    }
                },
                academics: userData.academics || [
                    {
                        degree: 'Bachelor of Computer Science',
                        institution: 'Tech University',
                        year: 2023,
                        gpa: 3.8,
                        specialization: 'Artificial Intelligence'
                    }
                ],
                skills: userData.skills || [
                    {
                        name: 'JavaScript',
                        level: 'advanced',
                        yearsOfExperience: 3,
                        certifications: [
                            {
                                name: 'JavaScript Developer Certification',
                                issuer: 'Tech Institute',
                                date: new Date('2023-06-01'),
                                expiryDate: new Date('2025-06-01')
                            }
                        ]
                    }
                ],
                societyMembership: {
                    memberSince: new Date(),
                    role: userData.role || 'member',
                    committees: userData.committees || ['technical', 'events'],
                    contributions: userData.contributions || [
                        {
                            type: 'event',
                            title: 'Tech Workshop Organization',
                            date: new Date('2024-01-15'),
                            description: 'Organized a successful JavaScript workshop',
                            impact: '50+ participants attended'
                        }
                    ]
                },
                preferences: {
                    notifications: { email: true, sms: false, push: true },
                    privacy: { profileVisibility: 'members', showContactInfo: false, showAcademics: true },
                    interests: userData.interests || ['technology', 'programming', 'AI']
                }
            });
            
            await user.save();
            console.log('✅ Enhanced user created with embedded documents and arrays');
            return user;
        } catch (error) {
            console.error('❌ Error creating enhanced user:', error.message);
            throw error;
        }
    }
    
    static async findUsersWithComplexQueries() {
        try {
            const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
            
            const skilledUsers = await EnhancedUser.find({
                'skills.name': 'JavaScript',
                'skills.level': 'advanced'
            });
            
            const localUsers = await EnhancedUser.find({
                'personalInfo.address.city': 'New York'
            });
            
            const certifiedUsers = await EnhancedUser.find({
                'skills.certifications.name': { $exists: true }
            });
            
            const committeeMembers = await EnhancedUser.find({
                'societyMembership.committees': 'technical'
            });
            
            const interestedUsers = await EnhancedUser.find({
                'preferences.interests': 'AI'
            });
            
            return {
                skilledUsers,
                localUsers,
                certifiedUsers,
                committeeMembers,
                interestedUsers
            };
        } catch (error) {
            console.error('❌ Error in complex find operations:', error.message);
            throw error;
        }
    }
    
    static async updateEmbeddedDocuments(userId) {
        try {
            const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
            
            await EnhancedUser.updateOne(
                { _id: userId },
                { 
                    $set: { 
                        'personalInfo.phoneNumber': '+9876543210',
                        'personalInfo.address.city': 'San Francisco'
                    }
                }
            );
            
            await EnhancedUser.updateOne(
                { _id: userId },
                {
                    $push: {
                        skills: {
                            name: 'Python',
                            level: 'intermediate',
                            yearsOfExperience: 2,
                            certifications: []
                        }
                    }
                }
            );
            
            await EnhancedUser.updateOne(
                { _id: userId, 'skills.name': 'JavaScript' },
                {
                    $push: {
                        'skills.$.certifications': {
                            name: 'Advanced React Certification',
                            issuer: 'React Academy',
                            date: new Date(),
                            expiryDate: new Date('2025-12-31')
                        }
                    }
                }
            );
            
            await EnhancedUser.updateOne(
                { _id: userId },
                {
                    $set: {
                        'preferences.notifications.sms': true,
                        'preferences.privacy.showContactInfo': true
                    },
                    $addToSet: {
                        'preferences.interests': 'databases'
                    }
                }
            );
            
            const updatedUser = await EnhancedUser.findById(userId);
            console.log('✅ All embedded document updates completed');
            return updatedUser;
        } catch (error) {
            console.error('❌ Error updating embedded documents:', error.message);
            throw error;
        }
    }
    
    static async deleteFromArrayOperations(userId) {
        try {
            const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
            
            await EnhancedUser.updateOne(
                { _id: userId },
                {
                    $pull: {
                        skills: { name: 'Python' },
                        'skills.$.certifications': {
                            name: 'JavaScript Developer Certification'
                        }
                    }
                }
            );
            
            const updatedUser = await EnhancedUser.findById(userId);
            console.log('✅ Array delete operations completed');
            return updatedUser;
        } catch (error) {
            console.error('❌ Error in array delete operations:', error.message);
            throw error;
        }
    }
    
    static async performComplexAggregations() {
        try {
            const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
            
            const skillDistribution = await EnhancedUser.aggregate([
                { $unwind: '$skills' },
                {
                    $group: {
                        _id: '$skills.level',
                        count: { $sum: 1 },
                        skills: { $push: '$skills.name' },
                        avgExperience: { $avg: '$skills.yearsOfExperience' }
                    }
                },
                { $sort: { count: -1 } }
            ]);
            
            const geoDistribution = await EnhancedUser.aggregate([
                {
                    $group: {
                        _id: '$personalInfo.address.city',
                        count: { $sum: 1 },
                        users: { $push: '$personalInfo.firstName' }
                    }
                },
                { $match: { count: { $gte: 1 } } },
                { $sort: { count: -1 } }
            ]);
            
            const committeeAnalysis = await EnhancedUser.aggregate([
                { $unwind: '$societyMembership.committees' },
                {
                    $group: {
                        _id: '$societyMembership.committees',
                        members: { $sum: 1 },
                        roles: { $addToSet: '$societyMembership.role' }
                    }
                },
                { $sort: { members: -1 } }
            ]);
            
            return {
                skillDistribution,
                geoDistribution,
                committeeAnalysis
            };
        } catch (error) {
            console.error('❌ Error in complex aggregations:', error.message);
            throw error;
        }
    }
    
    static async runAllDemos() {
        console.log('🚀 Starting Complete MongoDB Topics Demonstration\n');
        
        try {
            const user = await this.createEnhancedUser({
                name: 'Demo User',
                email: `demo${Date.now()}@example.com`,
                firstName: 'Demo',
                lastName: 'User'
            });
            
            await this.findUsersWithComplexQueries();
            await this.updateEmbeddedDocuments(user._id);
            await this.deleteFromArrayOperations(user._id);
            await this.performComplexAggregations();
            
            console.log('\n🎉 MongoDB Topics Demonstration Complete!');
            return user._id;
        } catch (error) {
            console.error('❌ Demo failed:', error.message);
            throw error;
        }
    }
}

const app = express();
const port = 3000;
const saltRounds = 12;

// ─── MongoDB Connection ───────────────────────────────────────────────────────
const MONGO_URI = "mongodb://localhost:27017/Login"; // change if using Atlas

mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Database connection error:', err));

// ─── User Schema & Model ──────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// ─── Event Schema & Model ───────────────────────────────────────────────────────
const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    attendees: {
        type: String,
        required: true
    },
    committees: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    tag: {
        type: String,
        enum: ['Flagship', 'Leadership', 'Open to all', 'Invite only'],
        default: 'Open to all'
    },
    eventType: {
        type: String,
        enum: ['cultural', 'technical', 'sports', 'academic', 'workshop', 'general'],
        default: 'general',
        required: true
    },
    societyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    index: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Create index for efficient filtering and sorting
eventSchema.index({ tag: 1, date: 1, index: 1 });
eventSchema.index({ societyId: 1 });
// Add index for eventType for efficient filtering
eventSchema.index({ eventType: 1 });
// Compound index for eventType and date for common queries
eventSchema.index({ eventType: 1, date: 1 });

const Event = mongoose.model('Event', eventSchema);

// ─── Export models for seeding ──────────────────────────────────────────────────
export { Event };

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ─── Register Route ───────────────────────────────────────────────────────────
app.post("/register", async (req, res) => {
    try {
        console.log('Received data:', req.body);

        const { name, email, password, confirmPassword } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists", success: false });
        }

        // Validate passwords match
        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Please enter same password in both fields", success: false });
        }

        // Hash password & save user
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        console.log('User registered successfully:', newUser.email);
        res.status(200).json({ message: "Member registered successfully", success: true });

    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to register user',
            error: error.message
        });
    }
});

// ─── Login Route ──────────────────────────────────────────────────────────────
app.post("/login", async (req, res) => {
    try {
        console.log('Received data:', req.body);

        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Email is not registered", success: false });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            res.status(200).json({ message: "User verified", success: true });
        } else {
            res.status(400).json({ message: "Invalid credentials", success: false });
        }

    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to login',
            error: error.message
        });
    }
});

// ─── Event Routes ───────────────────────────────────────────────────────────────
// Get all events with filtering, search and pagination
app.get("/events", async (req, res) => {
    try {
        const { tag, societyId, eventType, page = 1, limit = 10, sortBy = 'index', sortOrder = 'asc', search } = req.query;
        
        // Build filter object
        let filter = {};
        
        if (tag && tag !== 'All events') filter.tag = tag;
        if (societyId) filter.societyId = societyId;
        if (eventType && eventType !== 'all') filter.eventType = eventType;
        
        // Add search functionality
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
                { tag: { $regex: search, $options: 'i' } },
                { eventType: { $regex: search, $options: 'i' } }
            ];
        }
        
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
        
        const skip = (page - 1) * limit;
        
        const events = await Event.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit))
            .populate('societyId', 'name');
        
        const total = await Event.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            events,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalEvents: total,
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1
            },
            search: search || null
        });
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch events',
            error: error.message
        });
    }
});

// Add new event
app.post("/events", async (req, res) => {
    try {
        const { title, date, duration, location, attendees, committees, description, tag, societyId, index } = req.body;
        
        // Get the next index if not provided
        let nextIndex = index;
        if (nextIndex === undefined || nextIndex === null) {
            const lastEvent = await Event.findOne().sort({ index: -1 });
            nextIndex = lastEvent ? lastEvent.index + 1 : 1;
        }
        
        const newEvent = new Event({
            title,
            date,
            duration,
            location,
            attendees,
            committees,
            description,
            tag: tag || 'Open to all',
            societyId,
            index: nextIndex
        });
        
        await newEvent.save();
        await newEvent.populate('societyId', 'name');
        
        console.log('Event created successfully:', newEvent.title);
        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event: newEvent
        });
    } catch (error) {
        console.error('Error creating event:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create event',
            error: error.message
        });
    }
});

// Update event
app.put("/events/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        
        const event = await Event.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('societyId', 'name');
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            event
        });
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update event',
            error: error.message
        });
    }
});

// Delete event
app.delete("/events/:id", async (req, res) => {
    try {
        const { id } = req.params;
        
        const event = await Event.findByIdAndDelete(id);
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Event deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete event',
            error: error.message
        });
    }
});

// Get unique tags for filtering
app.get("/events/tags", async (req, res) => {
    try {
        const tags = await Event.distinct('tag');
        res.status(200).json({
            success: true,
            tags: ['All events', ...tags]
        });
    } catch (error) {
        console.error('Error fetching tags:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tags',
            error: error.message
        });
    }
});

// Update an event
app.put("/events/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, date, duration, location, attendees, committees, description, tag, eventType } = req.body;
        
        const updatedEvent = await Event.findByIdAndUpdate(
            id,
            {
                title,
                date,
                duration,
                location,
                attendees,
                committees,
                description,
                tag: tag || 'Open to all',
                eventType: eventType || 'general'
            },
            { new: true, runValidators: true }
        ).populate('societyId', 'name');
        
        if (!updatedEvent) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        console.log('Event updated successfully:', updatedEvent.title);
        res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            event: updatedEvent
        });
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update event',
            error: error.message
        });
    }
});

// Delete an event
app.delete("/events/:id", async (req, res) => {
    try {
        const { id } = req.params;
        
        const deletedEvent = await Event.findByIdAndDelete(id);
        
        if (!deletedEvent) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        console.log('Event deleted successfully:', deletedEvent.title);
        res.status(200).json({
            success: true,
            message: 'Event deleted successfully',
            event: deletedEvent
        });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete event',
            error: error.message
        });
    }
});

// ─── Embedded Documents & Arrays Routes ───────────────────────────────────────────

// Create enhanced user with embedded documents and arrays
app.post("/demo/embedded/create", async (req, res) => {
    try {
        const userData = {
            name: req.body.name || 'Demo User',
            email: req.body.email || `demo${Date.now()}@example.com`,
            firstName: req.body.firstName || 'John',
            lastName: req.body.lastName || 'Doe',
            interests: req.body.interests || ['technology', 'programming']
        };
        
        const user = await MongoDBTopicsDemo.createEnhancedUser(userData);
        
        res.status(201).json({
            success: true,
            message: 'Enhanced user created with embedded documents and arrays',
            data: {
                userId: user._id,
                name: user.name,
                email: user.email,
                personalInfo: user.personalInfo,
                skillsCount: user.skills.length,
                academicsCount: user.academics.length,
                contributionsCount: user.societyMembership.contributions.length
            }
        });
    } catch (error) {
        console.error('Error creating enhanced user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create enhanced user',
            error: error.message
        });
    }
});

// Find operations with embedded documents and arrays
app.get("/demo/embedded/find", async (req, res) => {
    try {
        const results = await MongoDBTopicsDemo.findUsersWithComplexQueries();
        
        res.status(200).json({
            success: true,
            message: 'Complex find operations completed',
            data: {
                skilledUsers: results.skilledUsers.length,
                localUsers: results.localUsers.length,
                certifiedUsers: results.certifiedUsers.length,
                committeeMembers: results.committeeMembers.length,
                interestedUsers: results.interestedUsers.length,
                examples: {
                    skilledUsers: results.skilledUsers.slice(0, 2).map(u => ({
                        name: u.name,
                        skills: u.skills.map(s => s.name)
                    })),
                    localUsers: results.localUsers.slice(0, 2).map(u => ({
                        name: u.name,
                        city: u.personalInfo.address.city
                    }))
                }
            }
        });
    } catch (error) {
        console.error('Error in complex find operations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to perform complex find operations',
            error: error.message
        });
    }
});

// Update embedded documents and arrays
app.put("/demo/embedded/update/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        
        const updatedUser = await MongoDBTopicsDemo.updateEmbeddedDocuments(userId);
        
        res.status(200).json({
            success: true,
            message: 'Embedded documents and arrays updated successfully',
            data: {
                userId: updatedUser._id,
                name: updatedUser.name,
                phone: updatedUser.personalInfo.phoneNumber,
                city: updatedUser.personalInfo.address.city,
                skillsCount: updatedUser.skills.length,
                contributionsCount: updatedUser.societyMembership.contributions.length,
                smsNotifications: updatedUser.preferences.notifications.sms,
                interests: updatedUser.preferences.interests
            }
        });
    } catch (error) {
        console.error('Error updating embedded documents:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update embedded documents',
            error: error.message
        });
    }
});

// Delete operations with arrays
app.delete("/demo/embedded/delete/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        
        const updatedUser = await MongoDBTopicsDemo.deleteFromArrayOperations(userId);
        
        res.status(200).json({
            success: true,
            message: 'Array delete operations completed',
            data: {
                userId: updatedUser._id,
                remainingSkills: updatedUser.skills.length,
                remainingContributions: updatedUser.societyMembership.contributions.length,
                remainingInterests: updatedUser.preferences.interests.length
            }
        });
    } catch (error) {
        console.error('Error in array delete operations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to perform array delete operations',
            error: error.message
        });
    }
});

// Complex aggregation pipelines
app.get("/demo/embedded/aggregation", async (req, res) => {
    try {
        const results = await MongoDBTopicsDemo.performComplexAggregations();
        
        res.status(200).json({
            success: true,
            message: 'Complex aggregation pipelines executed',
            data: results
        });
    } catch (error) {
        console.error('Error in complex aggregations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to execute complex aggregations',
            error: error.message
        });
    }
});

// Advanced array operations
app.post("/demo/embedded/arrays/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Add multiple skills at once
        const EnhancedUser = mongoose.model('EnhancedUser', enhancedUserSchema);
        await EnhancedUser.updateOne(
            { _id: userId },
            {
                $push: {
                    skills: {
                        $each: [
                            { name: 'Docker', level: 'intermediate', yearsOfExperience: 1, certifications: [] },
                            { name: 'Kubernetes', level: 'beginner', yearsOfExperience: 0, certifications: [] },
                            { name: 'AWS', level: 'intermediate', yearsOfExperience: 2, certifications: [] }
                        ]
                    }
                }
            }
        );
        
        // Update all intermediate skills
        await EnhancedUser.updateOne(
            { _id: userId },
            {
                $inc: { 'skills.$[skill].yearsOfExperience': 1 }
            },
            {
                arrayFilters: [{ 'skill.level': 'intermediate' }]
            }
        );
        
        const updatedUser = await EnhancedUser.findById(userId);
        
        res.status(200).json({
            success: true,
            message: 'Advanced array operations completed',
            data: {
                userId: updatedUser._id,
                totalSkills: updatedUser.skills.length,
                skills: updatedUser.skills.map(skill => ({
                    name: skill.name,
                    level: skill.level,
                    experience: skill.yearsOfExperience
                }))
            }
        });
    } catch (error) {
        console.error('Error in advanced array operations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to perform advanced array operations',
            error: error.message
        });
    }
});

// Run complete embedded documents demo
app.post("/demo/embedded/complete", async (req, res) => {
    try {
        const userId = await MongoDBTopicsDemo.runAllDemos();
        
        res.status(200).json({
            success: true,
            message: 'Complete embedded documents and arrays demo executed',
            data: {
                userId: userId,
                operations: [
                    '✅ Created enhanced user with embedded documents',
                    '✅ Performed complex find operations',
                    '✅ Updated embedded documents and arrays',
                    '✅ Executed array delete operations',
                    '✅ Performed advanced array operations',
                    '✅ Executed complex aggregation pipelines'
                ]
            }
        });
    } catch (error) {
        console.error('Error running complete demo:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to run complete demo',
            error: error.message
        });
    }
});

// ─── Advanced MongoDB Topics Routes ─────────────────────────────────────────────

// CRUD Operations Demo
app.get("/demo/crud", async (req, res) => {
    try {
        // CREATE
        const demoUser = new User({
            name: 'Demo User',
            email: `demo${Date.now()}@example.com`,
            password: 'demo123'
        });
        await demoUser.save();
        
        // READ
        const users = await User.find({}).limit(5);
        
        // UPDATE
        await User.findByIdAndUpdate(demoUser._id, { 
            $set: { name: 'Updated Demo User' } 
        });
        
        // DELETE
        await User.findByIdAndDelete(demoUser._id);
        
        res.json({
            success: true,
            message: 'CRUD operations demonstrated',
            data: {
                created: demoUser.email,
                read: users.length,
                updated: 'Demo User',
                deleted: demoUser._id
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Nested Documents Demo
app.post("/demo/nested", async (req, res) => {
    try {
        const nestedEvent = new Event({
            title: 'Nested Document Demo',
            date: 'Mon, 30 Sep  2:00 PM',
            duration: '2 hours',
            location: {
                name: 'Advanced Lab',
                address: 'Room 301, Tech Building',
                capacity: 30,
                facilities: ['VR Headsets', 'Computers', 'Smart Board']
            },
            organizer: {
                name: 'Dr. Smith',
                email: 'smith@university.edu',
                phone: '555-0123'
            },
            tags: ['demo', 'nested', 'advanced'],
            schedule: [
                { time: '2:00 PM', activity: 'Introduction to Nested Docs', speaker: 'Dr. Smith' },
                { time: '3:00 PM', activity: 'Hands-on Practice', speaker: 'Dr. Smith' }
            ]
        });
        
        await nestedEvent.save();
        res.json({
            success: true,
            message: 'Nested document created',
            event: nestedEvent
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update Operators Demo
app.put("/demo/update-operators/:eventId", async (req, res) => {
    try {
        const { eventId } = req.params;
        const { operation, value } = req.body;
        
        let update = {};
        
        switch (operation) {
            case '$set':
                update = { $set: { description: value } };
                break;
            case '$push':
                update = { $push: { tags: value } };
                break;
            case '$pull':
                update = { $pull: { tags: value } };
                break;
            case '$addToSet':
                update = { $addToSet: { tags: value } };
                break;
            case '$inc':
                update = { $inc: { index: parseInt(value) } };
                break;
            default:
                throw new Error('Invalid update operator');
        }
        
        const event = await Event.findByIdAndUpdate(eventId, update, { new: true });
        res.json({
            success: true,
            message: `Update operator ${operation} applied`,
            event
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Array Operations Demo
app.get("/demo/array-operations", async (req, res) => {
    try {
        // Find events with specific tags
        const techEvents = await Event.find({ tags: 'workshop' });
        
        // Find events with multiple tags
        const multiTagEvents = await Event.find({ 
            tags: { $size: { $gte: 2 } }
        });
        
        // Find events with all specified tags
        const specificEvents = await Event.find({ 
            tags: { $all: ['workshop', 'demo'] }
        });
        
        res.json({
            success: true,
            message: 'Array operations demonstrated',
            data: {
                techEvents: techEvents.length,
                multiTagEvents: multiTagEvents.length,
                specificEvents: specificEvents.length
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Indexing Demo
app.post("/demo/indexing", async (req, res) => {
    try {
        // Create various indexes
        await Event.collection.createIndex({ title: 'text', description: 'text' });
        await Event.collection.createIndex({ date: 1, 'location.name': 1 });
        await Event.collection.createIndex({ tags: 1 });
        
        // Get index information
        const indexes = await Event.collection.getIndexes();
        
        res.json({
            success: true,
            message: 'Indexes created successfully',
            indexes: Object.keys(indexes)
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Advanced Indexing Demo
app.post("/demo/advanced-indexing", async (req, res) => {
    try {
        const { indexType, field } = req.body;
        
        let result;
        switch (indexType) {
            case 'sparse':
                result = await Event.collection.createIndex({ [field]: 1 }, { sparse: true });
                break;
            case 'unique':
                result = await Event.collection.createIndex({ [field]: 1 }, { unique: true });
                break;
            case 'ttl':
                // Create a temporary collection for TTL demo
                const tempSchema = new mongoose.Schema({
                    title: String,
                    expiresAt: { type: Date, default: Date.now, expires: 60 } // 1 minute
                });
                const TempModel = mongoose.model('Temp', tempSchema);
                result = await TempModel.collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
                break;
            default:
                throw new Error('Invalid index type');
        }
        
        res.json({
            success: true,
            message: `${indexType} index created on ${field}`,
            result
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Sharding Concepts Demo (Informational)
app.get("/demo/sharding", (req, res) => {
    const shardingInfo = {
        concepts: {
            shardKey: 'Field used to distribute data across shards',
            chunks: 'Contiguous ranges of shard key values',
            balancer: 'Process that migrates chunks between shards',
            zones: 'Ranges of shard key values associated with specific shards'
        },
        strategies: {
            ranged: 'Good for range queries, can cause hotspots',
            hashed: 'Even distribution, random access patterns',
            compound: 'Multiple fields for better distribution'
        },
        considerations: [
            'Choose shard key based on query patterns',
            'Avoid monotonically increasing shard keys',
            'Consider cardinality of shard key',
            'Test sharding strategy before production'
        ]
    };
    
    res.json({
        success: true,
        message: 'Sharding concepts demonstrated',
        shardingInfo
    });
});

// Full-Text Search Demo
app.get("/demo/text-search", async (req, res) => {
    try {
        const { query } = req.query;
        
        if (!query) {
            return res.status(400).json({ success: false, message: 'Search query required' });
        }
        
        // Create text index if it doesn't exist
        try {
            await Event.collection.createIndex({ 
                title: 'text', 
                description: 'text', 
                tags: 'text' 
            });
        } catch (e) {
            // Index might already exist
        }
        
        const searchResults = await Event.find(
            { $text: { $search: query } },
            { score: { $meta: 'textScore' } }
        ).sort({ score: { $meta: 'textScore' } });
        
        res.json({
            success: true,
            message: `Text search for "${query}"`,
            results: searchResults,
            count: searchResults.length
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Aggregation Pipeline Demo
app.get("/demo/aggregation", async (req, res) => {
    try {
        const aggregation = await Event.aggregate([
            // Stage 1: Match events with tags
            { $match: { tags: { $exists: true, $ne: [] } } },
            
            // Stage 2: Unwind tags array
            { $unwind: '$tags' },
            
            // Stage 3: Group by tag and count
            { 
                $group: { 
                    _id: '$tags', 
                    count: { $sum: 1 },
                    events: { $push: '$title' }
                } 
            },
            
            // Stage 4: Sort by count
            { $sort: { count: -1 } },
            
            // Stage 5: Limit results
            { $limit: 10 }
        ]);
        
        res.json({
            success: true,
            message: 'Aggregation pipeline demonstrated',
            aggregation
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ─── Data Seeding & Testing Functions ─────────────────────────────────────────────

// Seed sample events for testing
async function seedSampleEvents() {
    try {
        console.log('🌱 Seeding sample events...');
        
        // Clear existing events
        await Event.deleteMany({});
        
        // Get a user to associate with events
        const user = await User.findOne();
        if (!user) {
            console.log('⚠️ No users found. Please register a user first.');
            return;
        }
        
        // Sample events data
        const sampleEvents = [
            {
                title: 'JavaScript Workshop',
                date: '2024-02-15',
                duration: '3 hours',
                location: 'Computer Lab 101',
                attendees: '30 students',
                committees: 'Technical Committee',
                description: 'Learn advanced JavaScript concepts and modern frameworks.',
                tag: 'Workshop',
                societyId: user._id,
                eventType: 'technical'
            },
            {
                title: 'Annual Cultural Fest',
                date: '2024-03-20',
                duration: '2 days',
                location: 'Main Auditorium',
                attendees: '500+ participants',
                committees: 'Cultural Committee',
                description: 'Annual cultural festival with music, dance, and drama performances.',
                tag: 'Flagship',
                societyId: user._id,
                eventType: 'cultural'
            },
            {
                title: 'Hackathon 2024',
                date: '2024-04-10',
                duration: '24 hours',
                location: 'Innovation Center',
                attendees: '100 developers',
                committees: 'Technical Committee',
                description: '24-hour coding competition with exciting prizes.',
                tag: 'Flagship',
                societyId: user._id,
                eventType: 'technical'
            },
            {
                title: 'Sports Meet',
                date: '2024-05-05',
                duration: '1 day',
                location: 'Sports Ground',
                attendees: '200 athletes',
                committees: 'Sports Committee',
                description: 'Annual sports competition with various athletic events.',
                tag: 'Open to all',
                societyId: user._id,
                eventType: 'sports'
            },
            {
                title: 'Career Guidance Session',
                date: '2024-06-12',
                duration: '2 hours',
                location: 'Conference Hall',
                attendees: '50 students',
                committees: 'Placement Cell',
                description: 'Expert guidance on career opportunities and interview preparation.',
                tag: 'Leadership',
                societyId: user._id,
                eventType: 'academic'
            }
        ];
        
        // Insert sample events
        await Event.insertMany(sampleEvents);
        console.log(`✅ Successfully seeded ${sampleEvents.length} sample events`);
        
    } catch (error) {
        console.error('❌ Error seeding events:', error.message);
    }
}

// Test database connection and collections
async function testDatabaseConnection() {
    try {
        console.log('🔍 Testing MongoDB connection...');
        
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log('📁 Available collections:', collections.map(c => c.name));
        
        // Check data counts
        const userCount = await User.countDocuments();
        const eventCount = await Event.countDocuments();
        
        console.log(`📊 Database Statistics:`);
        console.log(`   Users: ${userCount}`);
        console.log(`   Events: ${eventCount}`);
        
        if (userCount === 0) {
            console.log('⚠️ No users found. Register a user to get started.');
        }
        
        if (eventCount === 0) {
            console.log('⚠️ No events found. Use /seed-events to add sample data.');
        }
        
        console.log('✅ Database connection test completed');
        
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
    }
}

// Run complete MongoDB demonstration
async function runCompleteDemo() {
    console.log('🚀 Starting Complete MongoDB Topics Demonstration\n');
    console.log('This will demonstrate all MongoDB topics:');
    console.log('✓ CRUD Operations');
    console.log('✓ Nested Documents');
    console.log('✓ Embedded Documents & Arrays');
    console.log('✓ Update Operators');
    console.log('✓ Array Operations');
    console.log('✓ Indexing');
    console.log('✓ Sharding Concepts');
    console.log('✓ Full-Text Search');
    console.log('✓ Aggregation Pipeline');
    console.log('\n' + '='.repeat(60));

    try {
        const userId = await MongoDBTopicsDemo.runAllDemos();
        
        console.log('\n' + '='.repeat(60));
        console.log('🎉 MongoDB Topics Demonstration Complete!');
        console.log('\n📋 What was demonstrated:');
        console.log('  • MongoDB connection and basic operations');
        console.log('  • Complex nested documents and arrays');
        console.log('  • All major update operators');
        console.log('  • Array querying and manipulation');
        console.log('  • Basic and advanced indexing techniques');
        console.log('  • Sharding concepts and strategies');
        console.log('  • Full-text search capabilities');
        console.log('  • Aggregation pipeline for data analysis');
        console.log('\n🌐 Access the interactive demo at: http://localhost:5173/mongodb-demo');
        console.log('🔗 Backend API endpoints available at: http://localhost:3000/demo/*');
        
        return userId;
    } catch (error) {
        console.error('❌ Demo failed:', error.message);
        throw error;
    }
}

// ─── Additional Utility Routes ─────────────────────────────────────────────────────

// Seed sample events
app.post("/seed-events", async (req, res) => {
    try {
        await seedSampleEvents();
        res.status(200).json({
            success: true,
            message: 'Sample events seeded successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to seed events',
            error: error.message
        });
    }
});

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        const userCount = await User.countDocuments();
        const eventCount = await Event.countDocuments();
        
        res.status(200).json({
            success: true,
            message: 'Database connection successful',
            data: {
                collections: collections.map(c => c.name),
                userCount,
                eventCount,
                connectionStatus: 'connected'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Database connection failed',
            error: error.message
        });
    }
});

// Run complete demo
app.post("/run-demo", async (req, res) => {
    try {
        const userId = await runCompleteDemo();
        res.status(200).json({
            success: true,
            message: 'Complete MongoDB demo executed successfully',
            data: {
                userId,
                operations: [
                    '✅ Created enhanced user with embedded documents',
                    '✅ Performed complex find operations',
                    '✅ Updated embedded documents and arrays',
                    '✅ Executed array delete operations',
                    '✅ Performed advanced array operations',
                    '✅ Executed complex aggregation pipelines'
                ]
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Demo execution failed',
            error: error.message
        });
    }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(port, async () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log('🎯 Society Management API Ready!');
    console.log('\n📋 Available Routes:');
    console.log('\n👤 User Management:');
    console.log('  POST /register              - Register new user');
    console.log('  POST /login                 - User login');
    console.log('\n🎪 Event Management:');
    console.log('  GET  /events                - Get all events');
    console.log('  POST /events                - Create new event');
    console.log('  PUT  /events/:id            - Update event');
    console.log('  DELETE /events/:id          - Delete event');
    console.log('  GET  /events/tags           - Get available tags');
    console.log('\n🎓 MongoDB Topics Demo:');
    console.log('  GET  /demo/crud             - CRUD Operations');
    console.log('  POST /demo/nested           - Nested Documents');
    console.log('  POST /demo/embedded/create  - Create Enhanced User');
    console.log('  GET  /demo/embedded/find    - Complex Find Operations');
    console.log('  PUT  /demo/embedded/update/:userId - Update Embedded Docs');
    console.log('  DELETE /demo/embedded/delete/:userId - Array Delete Operations');
    console.log('  GET  /demo/embedded/aggregation - Complex Aggregations');
    console.log('  POST /demo/embedded/arrays/:userId - Advanced Array Operations');
    console.log('  POST /demo/embedded/complete - Complete Embedded Demo');
    console.log('  PUT  /demo/update-operators/:eventId - Update Operators');
    console.log('  GET  /demo/array-operations - Array Operations');
    console.log('  POST /demo/indexing         - Basic Indexing');
    console.log('  POST /demo/advanced-indexing - Advanced Indexing');
    console.log('  GET  /demo/sharding         - Sharding Concepts');
    console.log('  GET  /demo/text-search      - Full-Text Search');
    console.log('  GET  /demo/aggregation      - Aggregation Pipeline');
    console.log('\n🛠️ Utility Routes:');
    console.log('  POST /seed-events           - Seed sample events');
    console.log('  GET  /test-db               - Test database connection');
    console.log('  POST /run-demo              - Run complete MongoDB demo');
    console.log('\n🌐 Frontend Integration:');
    console.log('  Interactive Demo: http://localhost:5173/mongodb-demo');
    console.log('  Society App: http://localhost:5173');
    
    // Test database connection on startup
    await testDatabaseConnection();
});