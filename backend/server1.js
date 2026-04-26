import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';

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

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(port, async () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});