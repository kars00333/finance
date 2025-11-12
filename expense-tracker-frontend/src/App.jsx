import { useEffect, useMemo, useState } from 'react'
import { login, listTx, createTx, setToken, getToken } from './api'

function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white border-b">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">💸 Expense Tracker</h1>
        <a className="text-sm text-indigo-600 hover:underline" href="https://localhost">v1</a>
      </div>
    </header>
  )
}

function SummaryCards({ txs }) {
  const { income, expense, net } = useMemo(() => {
    let income = 0, expense = 0
    for (const t of txs) {
      if (t.type === 'income') income += t.amount
      else expense += t.amount
    }
    return { income, expense, net: income - expense }
  }, [txs])

  const Item = ({ label, value, tone }) => (
    <div className="card">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`text-2xl font-semibold ${tone}`}>${value.toFixed(2)}</div>
    </div>
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Item label="Income" value={income} tone="text-emerald-600" />
      <Item label="Expense" value={expense} tone="text-rose-600" />
      <Item label="Net" value={net} tone={net >= 0 ? 'text-emerald-700' : 'text-rose-700'} />
    </div>
  )
}

function TxForm({ onCreate }) {
  const today = new Date().toISOString().slice(0, 10)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [type, setType] = useState('expense')
  const [date, setDate] = useState(today)
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault()
    setErr('')
    const a = Number(amount)
    if (!a || a <= 0) return setErr('Amount must be a positive number')
    if (!category) return setErr('Category is required')
    try {
      await onCreate({ amount: a, category, type, date, note: '' })
      setAmount(''); setCategory('')
    } catch (e) {
      setErr(String(e.message || e))
    }
  }

  return (
    <form onSubmit={submit} className="card grid grid-cols-1 md:grid-cols-5 gap-3">
      <input className="input" placeholder="Amount" value={amount} onChange={e=>setAmount(e.target.value)} />
      <input className="input" placeholder="Category" value={category} onChange={e=>setCategory(e.target.value)} />
      <select className="input" value={type} onChange={e=>setType(e.target.value)}>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>
      <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
      <button className="btn">Add</button>
      {err && <div className="col-span-full text-sm text-rose-600">{err}</div>}
    </form>
  )
}

function MonthFilter({ month, setMonth }) {
  return (
    <div className="card flex items-center gap-3">
      <label className="text-sm text-gray-600">Month</label>
      <input className="input" type="month" value={month} onChange={e=>setMonth(e.target.value)} />
      <button className="ml-auto text-sm text-gray-500 hover:text-gray-700" onClick={()=>setMonth('')}>Clear</button>
    </div>
  )
}

function TxTable({ txs }) {
  return (
    <div className="card overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="text-left text-gray-500">
          <tr>
            <th className="py-2 pr-3">Date</th>
            <th className="py-2 pr-3">Type</th>
            <th className="py-2 pr-3">Category</th>
            <th className="py-2 pr-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {txs.map(t => (
            <tr key={t.id} className="border-t">
              <td className="py-2 pr-3">{t.date}</td>
              <td className="py-2 pr-3">
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  t.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}>{t.type}</span>
              </td>
              <td className="py-2 pr-3">{t.category}</td>
              <td className={`py-2 pr-3 text-right ${t.type==='income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                ${t.amount.toFixed(2)}
              </td>
            </tr>
          ))}
          {txs.length === 0 && (
            <tr><td className="py-6 text-gray-500" colSpan="4">No transactions yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [txs, setTxs] = useState([])
  const [month, setMonth] = useState('')
  const [err, setErr] = useState('')
  const authed = Boolean(getToken())

  async function doLogin(e) {
    e.preventDefault()
    setErr('')
    try {
      const { token } = await login(email, password)
      setToken(token)
      await refresh()
    } catch (e) {
      setErr(String(e.message || e))
    }
  }

  async function refresh() {
    setErr('')
    try {
      const data = await listTx()
      setTxs(data)
    } catch (e) {
      setErr(String(e.message || e))
    }
  }

  async function onCreate(tx) {
    await createTx(tx)
    await refresh()
  }

  // Month filter (client-side)
  const filtered = useMemo(() => {
    if (!month) return txs
    return txs.filter(t => t.date.slice(0,7) === month)
  }, [txs, month])

  useEffect(() => { if (authed) refresh() }, [authed])

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-md mx-auto px-4 py-12">
          <form onSubmit={doLogin} className="card grid gap-3">
            <h2 className="text-xl font-semibold">Log in</h2>
            <input className="input" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input className="input" placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <button className="btn">Login</button>
            {err && <div className="text-sm text-rose-600">{err}</div>}
            <div className="text-xs text-gray-500">
              Tip: use <code>me@test.com</code> / <code>pass</code>
            </div>
          </form>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6">
        <SummaryCards txs={filtered} />
        <TxForm onCreate={onCreate} />
        <MonthFilter month={month} setMonth={setMonth} />
        {err && <div className="card text-rose-700 text-sm">{err}</div>}
        <TxTable txs={filtered} />
      </main>
    </div>
  )
}
