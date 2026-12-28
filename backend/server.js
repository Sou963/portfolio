const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
let mongoConnectionPromise;

// ---------- Models ----------
const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  number: { type: String, required: true },
  address: { type: String, required: true },
});
const Contact = mongoose.model('Contact', ContactSchema);

const HireSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  Email: { type: String, required: true },
  Number: { type: String, required: true },
  Address: { type: String, required: true },
});
const Hire = mongoose.model('Hire', HireSchema);

const UserSchema = new mongoose.Schema({
  Username: { type: String, required: true },
  Password: { type: String, required: true },
});
const User = mongoose.model('User', UserSchema);

app.use(express.json({ limit: '10kb' }));

async function ensureMongoConnection() {
  if (mongoose.connection.readyState === 1) return;
  if (!mongoConnectionPromise) {
    mongoConnectionPromise = mongoose.connect(MONGODB_URI);
  }
  try {
    await mongoConnectionPromise;
  } finally {
    mongoConnectionPromise = null;
  }
}

app.use('/api', async (req, res, next) => {
  try {
    await ensureMongoConnection();
    next();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return res.status(503).json({ success: false, error: 'Database unavailable. Please try again.' });
  }
});

// ---------- POST /api/contact  (index.html contact form) ----------
app.post('/api/contact', async (req, res) => {
  const { name, email, number, address } = req.body || {};
  if (!name || !email || !number || !address) {
    return res.status(400).json({ success: false, error: 'Please fill in all fields.' });
  }
  try {
    await Contact.create({ name, email, number, address });
    return res.json({ success: true, message: "Message sent! I'll get back to you soon." });
  } catch (err) {
    console.error('Contact submission failed:', err.message);
    return res.status(500).json({ success: false, error: 'Submission failed. Please try again.' });
  }
});

// ---------- POST /api/hire  (backend/hire.html form) ----------
app.post('/api/hire', async (req, res) => {
  const { Name, Email, Number, Address } = req.body || {};
  if (!Name || !Email || !Number || !Address) {
    return res.status(400).json({ success: false, error: 'Please fill in all fields before submitting.' });
  }
  try {
    await Hire.create({ Name, Email, Number, Address });
    return res.json({ success: true, message: "Your message was sent! I'll get back to you soon." });
  } catch (err) {
    console.error('Hire submission failed:', err.message);
    return res.status(500).json({ success: false, error: 'Submission failed.' });
  }
});

// ---------- POST /api/login  (backend/login.html form) ----------
app.post('/api/login', async (req, res) => {
  const { Username, Password } = req.body || {};
  if (!Username || !Password) {
    return res.status(400).json({ success: false, error: 'Login failed' });
  }
  try {
    const user = await User.findOne({ Username: Username, Password: Password });
    if (user) {
      return res.json({ success: true });
    }
    return res.status(401).json({ success: false, error: 'Login failed' });
  } catch (err) {
    console.error('Login lookup failed:', err.message);
    return res.status(500).json({ success: false, error: 'Login unavailable. Please try again.' });
  }
});

// ---------- GET /api/contacts  (backend/show.html admin table) ----------
app.get('/api/contacts', async (req, res) => {
  try {
    const docs = await Hire.find({});
    return res.json(docs.map((d) => ({
      id: d._id,
      Name: d.Name,
      Email: d.Email,
      Number: d.Number,
      Address: d.Address,
    })));
  } catch (err) {
    console.error('Contact list failed:', err.message);
    return res.status(500).json({ error: 'Unable to load contacts.' });
  }
});

app.use(express.static(PUBLIC_DIR));

async function startServer() {
  try {
    await ensureMongoConnection();
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log('Server running on port ' + PORT);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
