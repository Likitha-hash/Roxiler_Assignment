const { Store, Rating, User, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.createStore = async (req, res) => {
  const { name, email, address } = req.body;
  const store = await Store.create({ name, email, address });
  res.json({ store });
};

exports.listStores = async (req, res) => {
  const { q, page=1, pageSize=20 } = req.query;
  const where = {};
  if (q) where[Op.or] = [{ name: { [Op.iLike]: `%${q}%` } }, { address: { [Op.iLike]: `%${q}%` } }];
  const stores = await Store.findAll({ where, include: [{ model: Rating }] });
  const payload = stores.map(s => ({ id: s.id, name: s.name, email: s.email, address: s.address, rating: s.Ratings.length ? (s.Ratings.reduce((a,b)=>a+b.value,0)/s.Ratings.length) : null }));
  res.json({ stores: payload });
};

exports.submitRating = async (req, res) => {
  const { storeId, value } = req.body;
  if (!storeId || typeof value === 'undefined') return res.status(400).json({ message: 'Missing' });
  if (value < 1 || value > 5) return res.status(400).json({ message: 'Rating 1-5' });
  const existing = await Rating.findOne({ where: { userId: req.user.id, storeId } });
  if (existing) {
    existing.value = value;
    await existing.save();
    return res.json({ rating: existing });
  }
  const rating = await Rating.create({ userId: req.user.id, storeId, value });
  res.json({ rating });
};

exports.ratingsForOwner = async (req, res) => {
  const { storeId } = req.query;
  if (!storeId) return res.status(400).json({ message: 'storeId required' });
  const ratings = await Rating.findAll({ where: { storeId }, include: [User] });
  const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.value,0)/ratings.length).toFixed(2) : null;
  res.json({ ratings, avg });
};
