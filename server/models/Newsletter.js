import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Newsletter = sequelize.define('Newsletter', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
}, {
  timestamps: true,
  tableName: 'newsletter_subscribers',
})

export default Newsletter
