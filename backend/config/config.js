require('dotenv').config();

module.exports = {
  development: {
    storage: './database.sqlite',
    dialect: 'sqlite'
  },
  test: {
    storage: './test.sqlite',
    dialect: 'sqlite'
  },
  production: {
    storage: './database.sqlite',
    dialect: 'sqlite'
  },
};
