const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');


const SALT_ROUNDS = 10;


exports.signup = async (req, res) => {
const { name, email, address, password } = req.body;
if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });


// validation rules (server-side)
if (name.length < 20 || name.length > 60) return res.status(400).json({ message: 'Name length' });
if (password.length < 8 || password.length > 16) return res.status(400).json({ message: 'Password length' });
if (!/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) return res.status(400).json({ message: 'Password requirements' });


const existing = await User.findOne({ where: { email } });
if (existing) return res.status(409).json({ message: 'Email exists' });


const hash = await bcrypt.hash(password, SALT_ROUNDS);
const user = await User.create({ name, email, address, passwordHash: hash, role: 'user' });
return res.json({ message: 'User created', user: { id: user.id, email: user.email } });
};


exports.login = async (req, res) => {
const { email, password } = req.body;
const user = await User.findOne({ where: { email } });
if (!user) return res.status(401).json({ message: 'Invalid credentials' });
const ok = await user.verifyPassword(password);
if (!ok) return res.status(401).json({ message: 'Invalid credentials' });


const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
return res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
};


exports.updatePassword = async (req, res) => {
const { newPassword } = req.body;
if (!newPassword) return res.status(400).json({ message: 'Missing newPassword' });
if (newPassword.length < 8 || newPassword.length > 16) return res.status(400).json({ message: 'Password length' });
if (!/[A-Z]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) return res.status(400).json({ message: 'Password requirements' });
const hash = await bcrypt.hash(newPassword, 10);
req.user.passwordHash = hash;
await req.user.save();
res.json({ message: 'Password updated' });
};