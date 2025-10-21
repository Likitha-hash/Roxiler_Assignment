const express = require('express');
const { auth, permit } = require('../middleware/auth');
const { User, Store, Rating } = require('../models');
const { body } = require('express-validator');

const router = express.Router();

router.use(auth, permit('admin'));

// dashboard counts
router.get('/dashboard', async (req,res)=>{
  const totalUsers = await User.count();
  const totalStores = await Store.count();
  const totalRatings = await Rating.count();
  res.json({ totalUsers, totalStores, totalRatings });
});

// add user (admin creates any role)
router.post('/users', [
  body('name').isLength({min:20,max:60}),
  body('email').isEmail(),
  body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  body('address').isLength({max:400}),
  body('role').isIn(['admin','user','owner'])
], async (req,res)=>{
  const { name, email, password, address, role } = req.body;
  const bcrypt = require('bcryptjs');
  const existing = await User.findOne({where:{email}});
  if(existing) return res.status(400).json({error:'Email exists'});
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({name,email,passwordHash,address,role});
  res.json({ user });
});

// add store
router.post('/stores', async (req,res)=>{
  const { name, email, address, ownerId } = req.body;
  const store = await Store.create({ name, email, address, ownerId });
  res.json(store);
});

module.exports = router;
