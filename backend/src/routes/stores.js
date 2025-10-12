const express = require('express');
const router = express.Router();
const { Store, Rating, User } = require('../models');

// list stores (search by name/address)
router.get('/', async (req,res)=>{
  const { qname, qaddress, sort='id', dir='ASC' } = req.query;
  const where = {};
  if (qname) where.name = { [Op.like]: `%${qname}%` };
  if (qaddress) where.address = { [Op.like]: `%${qaddress}%` };
  const stores = await Store.findAll({ where, order: [[sort, dir]] });
  // include user's submitted rating and overall rating
  const results = await Promise.all(stores.map(async s=>{
    const avg = await Rating.findAll({ where: { storeId: s.id }, attributes: [[Rating.sequelize.fn('AVG', Rating.sequelize.col('value')), 'avg']]});
    const avgVal = avg[0].get('avg') || 0;
    const userRating = await Rating.findOne({ where: { storeId: s.id, userId: req.userId }});
    return { ...s.toJSON(), avgRating: Number(avgVal).toFixed(2), userRating: userRating ? userRating.value : null };
  }));
  res.json(results);
});

// submit or update rating
router.post('/:storeId/rate', async (req,res)=>{
  const { value } = req.body;
  const { storeId } = req.params;
  if (!value || value < 1 || value > 5) return res.status(400).json({ message: 'Value 1-5' });
  let rating = await Rating.findOne({ where: { storeId, userId: req.userId }});
  if (rating) {
    rating.value = value; await rating.save();
    return res.json(rating);
  }
  rating = await Rating.create({ storeId, userId: req.userId, value });
  res.json(rating);
});

module.exports = router;

