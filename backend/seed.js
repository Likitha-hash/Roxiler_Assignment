const bcrypt = require('bcryptjs');
const { User, Store, Rating } = require('./models');

module.exports = async function seed(){
  const pw = await bcrypt.hash('Admin@1234', 10);
  const admin = await User.create({ name:'System Administrator Demo User LongName', email:'admin@example.com', passwordHash: pw, address:'HQ', role:'admin' });
  const ownerPw = await bcrypt.hash('Owner@1234', 10);
  const owner = await User.create({ name:'Store Owner Demo LongName 20Chars', email:'owner@example.com', passwordHash: ownerPw, address:'Owner Addr', role:'owner' });
  const userPw = await bcrypt.hash('User@1234', 10);
  const normal = await User.create({ name:'Normal User Demo LongName 20', email:'user@example.com', passwordHash: userPw, address:'User Addr', role:'user' });

  const s1 = await Store.create({ name:'Corner Shop Demo', email:'s1@shop.com', address:'Market Road', ownerId: owner.id });
  const s2 = await Store.create({ name:'Grocery Demo Store', email:'s2@shop.com', address:'Street 2', ownerId: owner.id });

  await Rating.create({ rating:4, userId: normal.id, storeId: s1.id });
  await Rating.create({ rating:5, userId: normal.id, storeId: s2.id });
};
