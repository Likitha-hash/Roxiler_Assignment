const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/stores', require('./routes/stores'));
app.use('/admin', require('./routes/admin'));
// owner route not included in snippet for brevity

const PORT = process.env.PORT || 4000;

async function start(){
  await sequelize.sync({ force: true }); // force true here for demo: re-create fresh DB each run
  // seed minimal data
  await require('./seed')();
  app.listen(PORT, ()=> console.log('Server on', PORT));
}
start();
