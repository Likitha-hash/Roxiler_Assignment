const { User, Store, Rating, sequelize } = require('../models');
const { Op } = require('sequelize');


exports.dashboard = async (req, res) => {
const totalUsers = await User.count();
const totalStores = await Store.count();
const totalRatings = await Rating.count();
res.json({ totalUsers, totalStores, totalRatings });
};


exports.createUser = async (req, res) => {
const { name, email, address, password, role } = req.body;
if (!name || !email || !password || !role) return res.status(400).json({ message: 'Missing' });
const hash = await require('bcrypt').hash(password, 10);
const user = await User.create({ name, email, address, passwordHash: hash, role });
res.json({ user });
};


exports.listUsers = async (req, res) => {
const { q, role } = req.query;
const where = {};
if (role) where.role = role;
if (q) where[Op.or] = [ { name: { [Op.iLike]: `%${q}%` } }, { email: { [Op.iLike]: `%${q}%` } }, { address: { [Op.iLike]: `%${q}%` } } ];
const users = await User.findAll({ where });
res.json({ users });
};


exports.listStores = async (req, res) => {
const { q } = req.query;
const where = {};
if (q) where[Op.or] = [ { name: { [Op.iLike]: `%${q}%` } }, { address: { [Op.iLike]: `%${q}%` } } ];
// include aggregate rating
const stores = await Store.findAll({
where,
include: [{ model: Rating }]
});


const payload = stores.map(s => {
const avg = s.Ratings && s.Ratings.length ? (s.Ratings.reduce((a,b)=>a+b.value,0)/s.Ratings.length).toFixed(2) : null;
return { id: s.id, name: s.name, email: s.email, address: s.address, rating: avg };
});
res.json({ stores: payload });
};