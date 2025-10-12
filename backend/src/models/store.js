const { DataTypes, Model } = require('sequelize');

class Store extends Model {
  static initModel(sequelize) {
    Store.init({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(200), allowNull: false },
      email: { type: DataTypes.STRING(255) },
      address: { type: DataTypes.STRING(400) }
    }, { sequelize, modelName: 'Store' });
    return Store;
  }
}

module.exports = Store;
