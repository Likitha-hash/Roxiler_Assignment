const jwt = require('jsonwebtoken');
const { User } = require('../models');
const SECRET = 'replace_with_secure_secret';

async function auth(req,res,next){
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({error: 'No token'});
  const token = header.split(' ')[1];
  try{
    const payload = jwt.verify(token, SECRET);
    const user = await User.findByPk(payload.id);
    if(!user) return res.status(401).json({error:'User not found'});
    req.user = user;
    next();
  }catch(e){ return res.status(401).json({error:'Invalid token'}); }
}

function permit(...roles){
  return (req,res,next) => {
    if(!roles.includes(req.user.role)) return res.status(403).json({error:'Forbidden'});
    next();
  };
}

module.exports = { auth, permit, SECRET };
