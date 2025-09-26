'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Beverage extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Beverage.belongsTo(models.MerchantFood, { foreignKey: "MerchantFoodId" })

    }
  }
  Beverage.init({
    name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "Name is required!" },
      notEmpty: { msg: "Name is required!" }
    }
  },
    price: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      notNull: { msg: "Price is required!" },
      notEmpty: { msg: "Price is required!" },
      min: {
          args: 1,
          msg: "Price must be greater than 0"
        }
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
    imageUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "ImageUrl is required!" },
      notEmpty: { msg: "ImageUrl is required!" }
    }
  },
    stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      notNull: { msg: "Stock is required!" },
      notEmpty: { msg: "Stock is required!" },
      min: {
          args: 1,
          msg: "Stock must be greater than 0"
        }
    }
  },
    MerchantFoodId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Beverage',
  });
  return Beverage;
};