'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Order.belongsTo(models.UserProfile,{foreignKey:'UserProfileId'})
      Order.belongsTo(models.MerchantFood,{foreignKey: 'MerchantFoodId'})
    }
  }
  Order.init({
    UserProfileId: DataTypes.INTEGER,
    MerchantFoodId: DataTypes.INTEGER,
    code: DataTypes.STRING,
    price: DataTypes.INTEGER,
    address: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Order',
  });
  Order.beforeCreate((inst) => {
    let hari = new Date().getDate()
    let bulan = new Date().getMonth()
    inst.code = `${hari}${bulan}-${inst.MerchantFoodId}-${inst.UserProfileId}-${inst.price}`
  })
  return Order;
};