const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const authRoutes = require('./routes/auth');

const app = express();
app.use(express.json());

// CORS: तुमच्या Vercel लिंकला इथे परवानगी द्या
app.use(cors({
    origin: ["http://localhost:3000", "https://vercel.app"],
    credentials: true
}));

app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`✅ Backend live on port ${PORT}`));
