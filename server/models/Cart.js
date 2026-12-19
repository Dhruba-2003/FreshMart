import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'
import Product from './Product.js'

export const Cart = sequelize.define(
  'Cart',
  {
    owner: { type: DataTypes.STRING, primaryKey: true },
    imported: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: 'carts' },
)

export const CartItem = sequelize.define(
  'CartItem',
  {
    owner: {
      type: DataTypes.STRING,
      primaryKey: true,
      references: { model: Cart, key: 'owner' },
      onDelete: 'CASCADE',
    },
    productId: {
      type: DataTypes.STRING,
      primaryKey: true,
      references: { model: Product, key: 'id' },
    },
    createdAt: { type: DataTypes.DATE(3), allowNull: false },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  },
  { tableName: 'cart_items' },
)
CartItem.belongsTo(Product, { foreignKey: 'productId' })
