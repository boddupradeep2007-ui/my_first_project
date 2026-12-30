import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'shopease-development-secret';
const demoProducts = [
    { _id: '1', name: 'Auraluxe Headphones', category: 'Audio', price: 129.99, originalPrice: 169.99, rating: 4.8, reviews: 238, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85', badge: 'Best Seller', description: 'Immersive over-ear headphones with deep bass and 40-hour battery life.' },
    { _id: '2', name: 'Urban Carry Backpack', category: 'Accessories', price: 89.50, originalPrice: 110, rating: 4.7, reviews: 184, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85', badge: 'New', description: 'A refined everyday backpack with padded laptop storage.' },
    { _id: '3', name: 'Nordic Watch', category: 'Fashion', price: 149, originalPrice: 199, rating: 4.9, reviews: 312, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', badge: 'Trending', description: 'Minimal Scandinavian timepiece with a premium leather strap.' },
    { _id: '4', name: 'Solace Sneakers', category: 'Shoes', price: 78, originalPrice: 96, rating: 4.6, reviews: 126, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', badge: '20% Off', description: 'Lightweight statement sneakers made for everyday movement.' },
    { _id: '5', name: 'Studio Desk Lamp', category: 'Home', price: 64.99, originalPrice: 80, rating: 4.5, reviews: 92, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=85', badge: 'Popular', description: 'Warm, adjustable lighting for focused work and calm evenings.' },
    { _id: '6', name: 'Classic Essentials Set', category: 'Fashion', price: 58, originalPrice: 72, rating: 4.7, reviews: 205, image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=85', badge: 'Limited', description: 'Premium everyday essentials with a timeless silhouette.' }
];

const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch { res.status(401).json({ message: 'Unauthorized' }); }
};

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'demo mode' }));

app.get('/api/products', async (_req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products.length ? products : demoProducts);
    } catch { res.json(demoProducts); }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) return res.json(product);
    } catch { }
    const product = demoProducts.find((item) => item._id === req.params.id);
    product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: 'Please provide valid registration details.' });
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, password: passwordHash });
        const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) { res.status(500).json({ message: 'Registration failed.' }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase() });
        if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
        const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch { res.status(500).json({ message: 'Login failed.' }); }
});

app.post('/api/orders', async (req, res) => {
    try {
        const order = await Order.create(req.body);
        res.status(201).json(order);
    } catch { res.status(201).json({ _id: `SE-${Date.now()}`, status: 'Processing', ...req.body, createdAt: new Date() }); }
});

app.get('/api/orders', auth, async (_req, res) => {
    try { res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 })); }
    catch { res.json([]); }
});

app.post('/api/products', auth, async (req, res) => {
    try { res.status(201).json(await Product.create(req.body)); }
    catch (error) { res.status(400).json({ message: 'Could not create product.' }); }
});

app.put('/api/products/:id', auth, async (req, res) => {
    try { res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); }
    catch { res.status(400).json({ message: 'Could not update product.' }); }
});

app.delete('/api/products/:id', auth, async (req, res) => {
    try { await Product.findByIdAndDelete(req.params.id); res.json({ success: true }); }
    catch { res.status(400).json({ message: 'Could not delete product.' }); }
});

app.use((req, res) => res.status(404).json({ message: 'API route not found.' }));

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopease';
mongoose.connect(mongoUri).then(async () => {
    if (await Product.countDocuments() === 0) await Product.insertMany(demoProducts.map(({ _id, ...item }) => item));
    console.log('MongoDB connected');
}).catch(() => console.log('MongoDB unavailable — using demo product data'));

app.listen(port, () => console.log(`ShopEase API running on http://localhost:${port}`));
