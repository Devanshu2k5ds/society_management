import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';

const app = express();
const port = 3000;
const saltRounds = 12;

// ─── MongoDB Connection ───────────────────────────────────────────────────────
const MONGO_URI = "mongodb+srv://devanshu:1234@cluster1.cztktdj.mongodb.net/?appName=Cluster1"; // Atlas with database name

mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log('✅ Connected to MongoDB Atlas successfully');
    })
    .catch(err => {
        console.error('❌ Database connection error:', err);
    });

// ─── Society Schema & Model ───────────────────────────────────────────────────
const societySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['technical', 'cultural', 'sports', 'academic', 'professional', 'social']
    },
    president: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    members: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        role: {
            type: String,
            enum: ['president', 'vice_president', 'secretary', 'treasurer', 'member'],
            default: 'member'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    tags: [String],
    contactInfo: {
        email: String,
        phone: String,
        location: String
    }
}, { timestamps: true });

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
    },
    societies: [{
        society: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Society'
        },
        role: {
            type: String,
            enum: ['president', 'vice_president', 'secretary', 'treasurer', 'member'],
            default: 'member'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Society = mongoose.model('Society', societySchema);

// ─── Event Schema & Model ───────────────────────────────────────────────────────
const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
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
    tag: {
        type: String,
        enum: ['Flagship', 'Leadership', 'Open to all', 'Invite only'],
        default: 'Open to all'
    },
    eventType: {
        type: String,
        enum: ['cultural', 'technical', 'sports', 'academic', 'workshop', 'general'],
        default: 'general'
    },
    societyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Society',
        required: true
    },
    organizer: {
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
// Compound index for eventType and date for common queries
eventSchema.index({ eventType: 1, date: 1 });

const Event = mongoose.model('Event', eventSchema);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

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
        console.log('🔐 Login request received:', { email: req.body.email });

        const { email, password } = req.body;

        // Check database connection
        if (mongoose.connection.readyState !== 1) {
            console.log('❌ Database not connected');
            return res.status(500).json({ message: "Database not connected", success: false });
        }

        console.log('🔍 Looking for user with email:', email);
        
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            console.log('❌ User not found with email:', email);
            
            // Check if any users exist in database
            const totalUsers = await User.countDocuments();
            console.log('📊 Total users in database:', totalUsers);
            
            // List all users (for debugging)
            const allUsers = await User.find({}, { email: 1, name: 1 });
            console.log('👥 All users:', allUsers.map(u => ({ email: u.email, name: u.name })));
            
            return res.status(400).json({ message: "Email is not registered", success: false });
        }

        console.log('✅ User found:', { name: user.name, email: user.email });

        // Compare password
        console.log('🔑 Comparing password...');
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (isMatch) {
            console.log('✅ Password match successful!');
            res.status(200).json({ 
                message: "User verified", 
                success: true,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email
                }
            });
        } else {
            console.log('❌ Password mismatch');
            res.status(400).json({ message: "Invalid credentials", success: false });
        }

    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to login',
            error: error.message
        });
    }
});

// ─── Test Route for Atlas Debugging ────────────────────────────────────────────
app.get("/test-db", async (req, res) => {
    try {
        console.log('🧪 Testing database connection...');
        
        // Check connection status
        const connectionState = mongoose.connection.readyState;
        const states = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        
        console.log('📊 Connection state:', states[connectionState]);
        
        if (connectionState !== 1) {
            return res.status(500).json({
                message: "Database not connected",
                state: states[connectionState]
            });
        }
        
        // Count users
        const userCount = await User.countDocuments();
        console.log('👥 Total users:', userCount);
        
        // Get all users (without passwords)
        const users = await User.find({}, { password: 0 });
        console.log('📋 Users found:', users.length);
        
        // Count societies
        const societyCount = await Society.countDocuments();
        console.log('🏛️ Total societies:', societyCount);
        
        // Count events
        const eventCount = await Event.countDocuments();
        console.log('📅 Total events:', eventCount);
        
        res.json({
            success: true,
            message: "Database connection successful",
            connectionState: states[connectionState],
            stats: {
                users: userCount,
                societies: societyCount,
                events: eventCount
            },
            users: users.map(u => ({
                _id: u._id,
                name: u.name,
                email: u.email,
                createdAt: u.createdAt
            }))
        });
        
    } catch (error) {
        console.error('❌ Database test error:', error);
        res.status(500).json({
            success: false,
            message: "Database test failed",
            error: error.message
        });
    }
});


// ─── Society Management Routes ─────────────────────────────────────────────────

// Get all societies
app.get("/societies", async (req, res) => {
    try {
        const { category, isActive = true, page = 1, limit = 10, search } = req.query;
        
        let filter = { isActive };
        if (category && category !== 'all') filter.category = category;
        
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }
        
        const societies = await Society.find(filter)
            .populate('president', 'name email')
            .populate('members.user', 'name email')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));
        
        const total = await Society.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            societies,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalSocieties: total,
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch societies", error: error.message });
    }
});

// Create a new society
app.post("/societies", async (req, res) => {
    try {
        console.log('🏛️ Society creation request received:', req.body);
        
        const { name, description, category, presidentId, tags, contactInfo } = req.body;
        
        // Validate required fields
        if (!name || !description || !category || !presidentId) {
            console.log('❌ Missing required fields:', { name, description, category, presidentId });
            return res.status(400).json({ 
                message: "Missing required fields: name, description, category, presidentId", 
                success: false 
            });
        }
        
        console.log('✅ Society fields validated');
        
        // Check if society already exists
        const existingSociety = await Society.findOne({ name });
        if (existingSociety) {
            console.log('❌ Society already exists:', name);
            return res.status(400).json({ message: "Society already exists", success: false });
        }
        
        // Validate president exists
        console.log('👤 Validating president:', presidentId);
        const president = await User.findById(presidentId);
        if (!president) {
            console.log('❌ President not found:', presidentId);
            return res.status(400).json({ message: "President not found", success: false });
        }
        
        console.log('✅ President validated:', president.name);
        
        const newSociety = new Society({
            name,
            description,
            category,
            president: presidentId,
            members: [{
                user: presidentId,
                role: 'president',
                joinedAt: new Date()
            }],
            tags: tags || [],
            contactInfo: contactInfo || {}
        });
        
        console.log('💾 Saving society to database...');
        await newSociety.save();
        console.log('✅ Society saved successfully:', newSociety._id);
        
        console.log('🔗 Populating president info...');
        await newSociety.populate('president', 'name email');
        
        // Update user's societies array
        console.log('👤 Updating user societies array...');
        await User.findByIdAndUpdate(presidentId, {
            $push: {
                societies: {
                    society: newSociety._id,
                    role: 'president',
                    joinedAt: new Date()
                }
            }
        });
        
        console.log('🎉 Society creation complete!');
        res.status(201).json({
            success: true,
            message: "Society created successfully",
            society: newSociety
        });
    } catch (error) {
        console.error('❌ Society creation error:', error);
        res.status(500).json({ message: "Failed to create society", error: error.message });
    }
});

// Get society by ID
app.get("/societies/:id", async (req, res) => {
    try {
        const society = await Society.findById(req.params.id)
            .populate('president', 'name email')
            .populate('members.user', 'name email');
        
        if (!society) {
            return res.status(404).json({ message: "Society not found", success: false });
        }
        
        res.status(200).json({
            success: true,
            society
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch society", error: error.message });
    }
});

// Update society
app.put("/societies/:id", async (req, res) => {
    try {
        const { name, description, category, tags, contactInfo, isActive } = req.body;
        
        const society = await Society.findByIdAndUpdate(
            req.params.id,
            { name, description, category, tags, contactInfo, isActive },
            { new: true, runValidators: true }
        ).populate('president', 'name email');
        
        if (!society) {
            return res.status(404).json({ message: "Society not found", success: false });
        }
        
        res.status(200).json({
            success: true,
            message: "Society updated successfully",
            society
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update society", error: error.message });
    }
});

// Delete society (soft delete)
app.delete("/societies/:id", async (req, res) => {
    try {
        const society = await Society.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );
        
        if (!society) {
            return res.status(404).json({ message: "Society not found", success: false });
        }
        
        res.status(200).json({
            success: true,
            message: "Society deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete society", error: error.message });
    }
});

// Join a society
app.post("/societies/:id/join", async (req, res) => {
    try {
        const { userId, role = 'member' } = req.body;
        
        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({ message: "User not found", success: false });
        }
        
        // Check if society exists
        const society = await Society.findById(req.params.id);
        if (!society) {
            return res.status(404).json({ message: "Society not found", success: false });
        }
        
        // Check if user is already a member
        const isAlreadyMember = society.members.some(member => 
            member.user.toString() === userId
        );
        
        if (isAlreadyMember) {
            return res.status(400).json({ message: "User is already a member", success: false });
        }
        
        // Add user to society
        await Society.findByIdAndUpdate(req.params.id, {
            $push: {
                members: {
                    user: userId,
                    role,
                    joinedAt: new Date()
                }
            }
        });
        
        // Add society to user's societies
        await User.findByIdAndUpdate(userId, {
            $push: {
                societies: {
                    society: req.params.id,
                    role,
                    joinedAt: new Date()
                }
            }
        });
        
        res.status(200).json({
            success: true,
            message: "Joined society successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to join society", error: error.message });
    }
});

// Leave a society
app.post("/societies/:id/leave", async (req, res) => {
    try {
        const { userId } = req.body;
        
        // Remove user from society
        await Society.findByIdAndUpdate(req.params.id, {
            $pull: {
                members: { user: userId }
            }
        });
        
        // Remove society from user's societies
        await User.findByIdAndUpdate(userId, {
            $pull: {
                societies: { society: req.params.id }
            }
        });
        
        res.status(200).json({
            success: true,
            message: "Left society successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to leave society", error: error.message });
    }
});

// Get society categories
app.get("/societies/categories", async (req, res) => {
    try {
        const categories = ['all', 'technical', 'cultural', 'sports', 'academic', 'professional', 'social'];
        res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch categories", error: error.message });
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
            .populate('societyId', 'name category')
            .populate('organizer', 'name email');
        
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
        console.log('📝 Event creation request received:', req.body);
        
        const { title, date, duration, location, attendees, committees, description, tag, societyId, organizerId, index } = req.body;
        
        // Validate required fields
        if (!title || !date || !location || !societyId || !organizerId) {
            console.log('❌ Missing required fields:', { title, date, location, societyId, organizerId });
            return res.status(400).json({ 
                success: false, 
                message: "Missing required fields: title, date, location, societyId, organizerId" 
            });
        }
        
        console.log('✅ Fields validated, creating event...');
        
        // Get the next index if not provided
        let nextIndex = index;
        if (nextIndex === undefined || nextIndex === null) {
            const lastEvent = await Event.findOne().sort({ index: -1 });
            nextIndex = lastEvent ? lastEvent.index + 1 : 1;
            console.log('📊 Generated index:', nextIndex);
        }
        
        const newEvent = new Event({
            title, date, duration, location, attendees, committees, description, 
            tag: tag || 'Open to all', societyId, organizer: organizerId, index: nextIndex
        });
        
        console.log('💾 Saving event to database...');
        await newEvent.save();
        console.log('✅ Event saved successfully:', newEvent._id);
        
        console.log('🔗 Populating references...');
        await newEvent.populate('societyId', 'name category');
        await newEvent.populate('organizer', 'name email');
        
        console.log('🎉 Event creation complete!');
        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event: newEvent
        });
    } catch (error) {
        console.error('❌ Event creation error:', error);
        res.status(500).json({ 
            success: false,
            message: "Failed to create event", 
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



// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(port, async () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});