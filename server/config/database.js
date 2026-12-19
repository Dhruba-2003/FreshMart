import { Sequelize } from 'sequelize'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const dbName = process.env.DB_NAME || 'freshmart'
const dbUser = process.env.DB_USER || 'root'
const dbPass = process.env.DB_PASS || ''
const dbHost = process.env.DB_HOST || 'localhost'
const dbPort = parseInt(process.env.DB_PORT || '3306', 10)

/**
 * Ensures the target MySQL database exists before Sequelize connects
 */
export async function ensureDatabaseExists() {
  const connection = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPass,
  })
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`)
  await connection.end()
}

const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? false : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
})

export default sequelize
