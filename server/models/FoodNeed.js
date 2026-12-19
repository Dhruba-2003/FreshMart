import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const FoodNeed = sequelize.define('FoodNeed', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'food_needs',
})

export default FoodNeed
