import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDb } from '../db/sqlite.js'

const router = Router()

router.post('/signup', async (req, res) => {
  const { email, password } = req.body
  const db = await getDb()
  try {
    const hash = await bcrypt.hash(password, 10)
    await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hash])
    res.status(201).json({ ok: true })
  } catch (e) {
    if (String(e).includes('UNIQUE')) return res.status(409).json({ error: 'Email already exists' })
    res.status(500).json({ error: 'Server error' })
  } finally { await db.close() }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const db = await getDb()
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email])
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token })
  } finally { await db.close() }
})

export default router
