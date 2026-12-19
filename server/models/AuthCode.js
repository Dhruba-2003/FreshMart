import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const AuthCode = sequelize.define('AuthCode', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  code: {
    type: DataTypes.STRING(6),
    allowNull: false,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,
  tableName: 'auth_codes',
  indexes: [
    {
      fields: ['email'],
    },
    {
      fields: ['code'],
    },
  ],
})

export default AuthCode
