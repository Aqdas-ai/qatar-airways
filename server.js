require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./config/database');
const session = require('./config/session');

const app = express();
const connected = connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session(connected));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/flights', require('./routes/flightRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/content', require('./routes/contentRoutes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use((error, req, res, next) => {
    const badInput = ['ValidationError', 'CastError', 'MulterError'].includes(error.name) || error.status === 400 || error.code === 11000;
    res.status(badInput ? 400 : 500).json({ message: badInput ? error.message : 'Server error' });
});

const PORT = process.env.PORT || 3000;
connected.then(() => app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`)));
