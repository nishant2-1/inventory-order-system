import { useEffect, useState } from 'react'
import { getCustomers, createCustomer, deleteCustomer } from '../api/client'

interface Customer {
  id: number
  name: string
  email: string
  phone: string
  address: string
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' })

  const load = async () => {
    try {
      const res = await getCustomers()
      setCustomers(res.data)
    } catch { setError('Failed to load customers') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async () => {
    if (!form.name || !form.email) return setError('Name and Email are required')
    try {
      await createCustomer(form)
      setForm({ name: '', email: '', phone: '', address: '' })
      setShowForm(false)
      setError('')
      load()
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to create customer')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this customer?')) return
    await deleteCustomer(id)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>New Customer</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="City, State" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleSubmit}>Create Customer</button>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : customers.length === 0 ? (
          <div className="empty">No customers yet. Add your first customer!</div>
        ) : (
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone || '—'}</td>
                  <td>{c.address || '—'}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}