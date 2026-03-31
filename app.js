require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const flash = require('connect-flash');
const connectDB = require('./app/config/db');
const path = require('path');
const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session & Flash
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret_key',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 60000 * 60 } // Extended to 1 hour
}));
app.use(flash());

// Pass Flash Messages to All Views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  next();
});

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Routes
const adminRoutes = require('./app/routes/adminRoutes');
const customerRoutes = require('./app/routes/customerRoutes');

app.use('/admin', adminRoutes);
app.use('/', customerRoutes);

// Error Handling (404)
app.use((req, res) => {
  res.status(404).render('404', { title: '404' });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
