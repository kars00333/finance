import sqlite3 from 'sqlite3'
import { open } from 'sqlite'

const dbFile = process.env.DB_FILE || './data/dev.sqlite'

export async function getDb () {
  const db = await open({ filename: dbFile, driver: sqlite3.Database })
  await db.exec('PRAGMA foreign_keys = ON;')
  return db
}
