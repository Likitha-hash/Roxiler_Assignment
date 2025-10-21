const { DataTypes } = require('sequelize');
module.exports = (sequelize) => sequelize.define('Store', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: true },
  address: { type: DataTypes.STRING(400) },
  ownerId: { type: DataTypes.INTEGER, allowNull: true },
});
