'use strict';
const {
  Model
} = require('sequelize');
const bcrypt = require('bcrypt');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.hasOne(models.UserProfile, {foreignKey:'UserId'})
      User.hasOne(models.UserMerchant, {foreignKey:'UserId'})
    }
      checkPassword(password) {
      return bcrypt.compareSync(password, this.password);
    }
     get roleDisplay() {
      return this.role[0].toUpperCase() + this.role.slice(1).toLowerCase();
    }
  }
  User.init({
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    role: DataTypes.STRING
  }, {
    hooks:{
      beforeCreate(instance,options){
        // console.log(instance, "<---ini bfore create");
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(instance.password, salt);
        instance.password = hash
      }
    },

    sequelize,
    modelName: 'User',
  });
  return User;
};