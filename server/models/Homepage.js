import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

export default sequelize.define('Homepage', {
  id: { type: DataTypes.STRING, primaryKey: true },
  content: { type: DataTypes.JSON, allowNull: false },
}, { tableName: 'homepage_content', timestamps: true })
