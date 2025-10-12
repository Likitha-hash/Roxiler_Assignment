const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { SECRET } = require('../middleware/auth');

const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

router.post('/signup',
  body('name').isLength({ min:20, max:60 }),
  body('email').isEmail(),
  body('address').isLength({ max:400 }).optional({ checkFalsy:true }),
  body('password').matches(passwordRegex),
  async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name,email,password,address } = req.body;
    const exists = await User.findOne({ where: { email }});
    if (exists) return res.status(400).json({ message: 'Email taken' });
    const hashed = await bcrypt.hash(password, 10);
    const u = await User.create({ name, email, address, password: hashed, role: 'user' });
    res.json({ id: u.id, email: u.email });
});

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({ min:1 }),
  async (req,res)=>{
    const { email, password } = req.body;
    const u = await User.findOne({ where: { email }});
    if (!u) return res.status(400).json({ message: 'Invalid' });
    const ok = await bcrypt.compare(password, u.password);
    if (!ok) return res.status(400).json({ message: 'Invalid' });
    const token = jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '8h' });
    res.json({ token, role: u.role, name: u.name });
});

module.exports = router;

