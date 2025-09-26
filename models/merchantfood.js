'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class MerchantFood extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      MerchantFood.hasMany(models.Beverage,{foreignKey: 'MerchantFoodId'})
      MerchantFood.hasMany(models.Order,{foreignKey:'MerchantFoodId'})
      MerchantFood.belongsTo(models.UserMerchant,{foreignKey:'UserMerchantId'})
    }
  }
  MerchantFood.init({
    name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "Name is required!" },
      notEmpty: { msg: "Name is required!" }
    }
  },
    address: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "address is required!" },
      notEmpty: { msg: "address is required!" }
    }
  },
    description: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "Description is required!" },
      notEmpty: { msg: "Description is required!" }
    }
  },
  // imageUrl: DataTypes.STRING,
    imageUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "ImageUrl is required!" },
      notEmpty: { msg: "ImageUrl is required!" }
    }
  },
    UserMerchantId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'MerchantFood',
  });
  return MerchantFood;
};