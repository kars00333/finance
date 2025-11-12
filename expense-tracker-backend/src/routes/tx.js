import { Router } from 'express'
import { getDb } from '../db/sqlite.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  const db = await getDb()
  try {
    const rows = await db.all('SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC', [req.user.id])
    res.json(rows)
  } finally { await db.close() }
})

router.post('/', async (req, res) => {
  const { amount, type, category, note = '', date } = req.body
  const db = await getDb()
  try {
    const r = await db.run(
      'INSERT INTO transactions (user_id, amount, type, category, note, date) VALUES (?,?,?,?,?,?)',
      [req.user.id, amount, type, category, note, date]
    )
    const item = await db.get('SELECT * FROM transactions WHERE id = ?', [r.lastID])
    res.status(201).json(item)
  } finally { await db.close() }
})

export default router
