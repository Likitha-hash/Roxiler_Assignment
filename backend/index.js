const express = require('express');
const cors = require('cors');
const { sequelize, User, Store, Rating } = require('./models');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const storeRoutes = require('./routes/store');
const ownerRoutes = require('./routes/owner');
const { authMiddleware } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/admin', authMiddleware, adminRoutes);
app.use('/stores', authMiddleware, storeRoutes); // user routes
app.use('/owner', authMiddleware, ownerRoutes);  // store owner routes

const PORT = process.env.PORT || 4000;

(async () => {
  await sequelize.sync(); // sync models (fast for prototype)
  // ensure admin exists (seed)
  const adminEmail = 'admin@example.com';
  const admin = await User.findOne({ where: { email: adminEmail }});
  if (!admin) {
    await User.create({ name: 'System Administrator', email: adminEmail, address: 'HQ', password: 'Admin@123', role: 'admin' });
    console.log('Seeded admin -> admin@example.com / Admin@123');
  }
  app.listen(PORT, () => console.log('Server running on', PORT));
})();
