const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

// signup (normal user only via public page)
router.post('/register', [
  body('name').isLength({min:20,max:60}),
  body('email').isEmail(),
  body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  body('address').isLength({max:400}),
], async (req,res)=>{
  const errs = validationResult(req);
  if(!errs.isEmpty()) return res.status(400).json({errors: errs.array()});
  const {name,email,password,address} = req.body;
  const existing = await User.findOne({where:{email}});
  if(existing) return res.status(400).json({error:'Email exists'});
  const passwordHash = await bcrypt.hash(password,10);
  const user = await User.create({name,email,passwordHash,address,role:'user'});
  const token = jwt.sign({id:user.id,role:user.role}, SECRET);
  res.json({token, user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});

// login
router.post('/login', [
  body('email').isEmail(),
  body('password').exists()
], async (req,res)=>{
  const {email,password} = req.body;
  const user = await User.findOne({where:{email}});
  if(!user) return res.status(400).json({error:'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(400).json({error:'Invalid credentials'});
  const token = jwt.sign({id:user.id,role:user.role}, SECRET);
  res.json({token, user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});

module.exports = router;
