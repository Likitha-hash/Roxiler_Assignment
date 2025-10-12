const express = require('express');
const router = express.Router();
const { Store, Rating, User } = require('../models');

// list stores belonging to logged-in owner
router.get('/my', async (req,res)=>{
  const stores = await Store.findAll({ where: { ownerId: req.userId }});
  res.json(stores);
});

// get ratings for a store (owner only)
router.get('/store/:storeId/ratings', async (req,res)=>{
  const { storeId } = req.params;
  const store = await Store.findByPk(storeId);
  if (!store || store.ownerId !== req.userId) return res.status(403).json({message:'Forbidden'});
  const ratings = await Rating.findAll({ where: { storeId }, include: [{ model: User, attributes: ['id','name','email'] }]});
  const avg = await Rating.findAll({ where: { storeId }, attributes: [[Rating.sequelize.fn('AVG', Rating.sequelize.col('value')), 'avg']]});
  const avgVal = avg[0].get('avg') || 0;
  res.json({ ratings, avg: Number(avgVal).toFixed(2) });
});

module.exports = router;
