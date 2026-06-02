import { useEffect, useState } from 'react'
import { getOrders, createOrder, deleteOrder, updateOrderStatus, getProducts, getCustomers } from '../api/client'

interface OrderItem { product_id: number; quantity: number }
interface Order {
  id: number
  customer_id: number
  status: string
  total_amount: number
  created_at: string
  order_items: { id: number; product_id: number; quantity: number; unit_price: number }[]
}
interface Product { id: number; name: string; price: number; stock: number }
interface Customer { id: number; name: string; email: string }

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState<OrderItem[]>([{ product_id: 0, quantity: 1 }])

  const load = async () => {
    try {
      const [o, p, c] = await Promise.all([getOrders(), getProducts(), getCustomers()])
      setOrders(o.data)
      setProducts(p.data)
      setCustomers(c.data)
    } catch { setError('Failed to load data') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const addItem = () => setItems([...items, { product_id: 0, quantity: 1 }])

  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i))

  const updateItem = (i: number, field: string, value: string) => {
    const updated = [...items]
    updated[i] = { ...updated[i], [field]: field === 'quantity' ? parseInt(value) : parseInt(value) }
    setItems(updated)
  }

  const handleSubmit = async () => {
    if (!customerId) return setError('Please select a customer')
    if (items.some(i => !i.product_id)) return setError('Please select a product for each item')
    try {
      await createOrder({ customer_id: parseInt(customerId), items })
      setCustomerId('')
      setItems([{ product_id: 0, quantity: 1 }])
      setShowForm(false)
      setError('')
      load()
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to create order')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this order?')) return
    await deleteOrder(id)
    load()
  }

  const handleStatus = async (id: number, status: string) => {
    await updateOrderStatus(id, status)
    load()
  }

  const getCustomerName = (id: number) => customers.find(c => c.id === id)?.name || `#${id}`
  const getProductName = (id: number) => products.find(p => p.id === id)?.name || `#${id}`

  const badgeClass = (status: string) => {
    if (status === 'completed') return 'badge badge-completed'
    if (status === 'cancelled') return 'badge badge-cancelled'
    return 'badge badge-pending'
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Order'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>New Order</h3>
          <div className="form-grid" style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <label>Customer *</label>
              <select value={customerId} onChange={e => setCustomerId(e.target.value)}>
                <option value="">Select customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
              </select>
            </div>
          </div>

          <h4 style={{ marginBottom: '0.8rem', color: '#555' }}>Order Items</h4>
          {items.map((item, i) => (
            <div key={i} className="form-grid" style={{ marginBottom: '0.5rem', alignItems: 'end' }}>
              <div className="form-group">
                <label>Product</label>
                <select value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                  <option value="0">Select product</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock}) — ₹{p.price}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" min="1" value={item.quantity}
                  onChange={e => updateItem(i, 'quantity', e.target.value)} />
              </div>
              {items.length > 1 && (
                <button className="btn btn-danger btn-sm" onClick={() => removeItem(i)}
                  style={{ marginBottom: '0.3rem' }}>Remove</button>
              )}
            </div>
          ))}

          <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
            <button className="btn btn-success" onClick={addItem}>+ Add Item</button>
            <button className="btn btn-primary" onClick={handleSubmit}>Place Order</button>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : orders.length === 0 ? (
          <div className="empty">No orders yet. Create your first order!</div>
        ) : (
          <table>
            <thead>
              <tr><th>ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{getCustomerName(o.customer_id)}</td>
                  <td>
                    {o.order_items.map(item => (
                      <div key={item.id} style={{ fontSize: '0.8rem' }}>
                        {getProductName(item.product_id)} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td><strong>₹{o.total_amount.toFixed(2)}</strong></td>
                  <td><span className={badgeClass(o.status)}>{o.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {o.status === 'pending' && (
                        <>
                          <button className="btn btn-success btn-sm"
                            onClick={() => handleStatus(o.id, 'completed')}>Complete</button>
                          <button className="btn btn-danger btn-sm"
                            onClick={() => handleStatus(o.id, 'cancelled')}>Cancel</button>
                        </>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}