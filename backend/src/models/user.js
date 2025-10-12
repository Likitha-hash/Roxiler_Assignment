const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcrypt');

class User extends Model {
  static initModel(sequelize) {
    User.init({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(60), allowNull: false },
      email: { type: DataTypes.STRING(255), unique: true, allowNull: false },
      address: { type: DataTypes.STRING(400) },
      passwordHash: { type: DataTypes.STRING },
      role: { type: DataTypes.ENUM('admin','user','owner'), defaultValue: 'user' }
    }, { sequelize, modelName: 'User' });

    User.prototype.verifyPassword = function(password) {
      return bcrypt.compare(password, this.passwordHash);
    };

    return User;
  }
}

module.exports = User;
