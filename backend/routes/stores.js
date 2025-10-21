const express = require('express');
const { Op } = require('sequelize');
const { auth } = require('../middleware/auth');
const { Store, Rating } = require('../models');

const router = express.Router();

// list stores with filter & sorting
// GET /stores?search=abc&sort=name&order=asc
router.get('/', auth, async (req,res)=>{
  const {search, sort='name', order='asc'} = req.query;
  const where = {};
  if(search) where[Op.or] = [
    { name: { [Op.substring]: search } },
    { address: { [Op.substring]: search } },
  ];
  const stores = await Store.findAll({ where, order:[[sort, order.toUpperCase()]] });
  // attach overall rating and user's rating (if any)
  const result = await Promise.all(stores.map(async s=>{
    const avg = await Rating.findAll({ where:{ storeId: s.id } });
    const total = avg.length;
    const sum = avg.reduce((a,b)=>a + b.rating, 0);
    const overall = total ? (sum/total).toFixed(2) : null;
    const userRatingRow = await Rating.findOne({ where:{ storeId: s.id, userId: req.user.id }});
    return { store: s, overallRating: overall, userRating: userRatingRow ? userRatingRow.rating : null };
  }));
  res.json(result);
});

// submit or update rating
router.post('/:id/rate', auth, async (req,res)=>{
  const storeId = req.params.id;
  const {rating} = req.body;
  if(!(rating>=1 && rating<=5)) return res.status(400).json({error:'Rating 1-5'});
  let r = await Rating.findOne({ where:{ userId: req.user.id, storeId }});
  if(r){
    r.rating = rating;
    await r.save();
  }else{
    r = await Rating.create({ userId: req.user.id, storeId, rating });
  }
  res.json({ok:true, rating: r});
});

module.exports = router;
