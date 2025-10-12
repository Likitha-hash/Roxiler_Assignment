const express = require('express');
const router = express.Router();
const { roleCheck } = require('../middleware/auth');
const { User, Store, Rating } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

router.use(roleCheck('admin'));

// Dashboard counts
router.get('/dashboard', async (req,res)=>{
  const users = await User.count();
  const stores = await Store.count();
  const ratings = await Rating.count();
  res.json({ users, stores, ratings });
});

// Create user (admin)
router.post('/users', async (req,res)=>{
  const { name,email,address,password,role } = req.body;
  if (!name || !email || !password) return res.status(400).json({message:'missing'});
  const hashed = await bcrypt.hash(password, 10);
  const u = await User.create({ name,email,address,password:hashed, role: role || 'user' });
  res.json(u);
});

// Create store (admin)
router.post('/stores', async (req,res)=>{
  const { name,email,address, ownerId } = req.body;
  const s = await Store.create({ name,email,address, ownerId });
  res.json(s);
});

// List users/stores with filter query params: name/email/address/role
router.get('/users', async (req,res)=>{
  const { name, email, address, role, sort='id', dir='ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  if (role) where.role = role;
  const users = await User.findAll({ where, order: [[sort, dir]] });
  res.json(users);
});

router.get('/stores', async (req,res)=>{
  const { name, email, address, sort='id', dir='ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  // include avg rating
  const stores = await Store.findAll({ where, order: [[sort, dir]] });
  // compute average per store quickly
  const results = await Promise.all(stores.map(async s=>{
    const avg = await Rating.findAll({ where: { storeId: s.id }, attributes: [[Rating.sequelize.fn('AVG', Rating.sequelize.col('value')), 'avg']]});
    const avgVal = avg[0].get('avg') || 0;
    return { ...s.toJSON(), avgRating: Number(avgVal).toFixed(2) };
  }));
  res.json(results);
});

module.exports = router;

