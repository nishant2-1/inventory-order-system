import { useEffect, useState } from 'react'
import { getProducts, createProduct, deleteProduct } from '../api/client'

interface Product {
  id: number
  name: string
  sku: string
  description: string
  price: number
  stock: number
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', sku: '', description: '', price: '', stock: '' })

  const load = async () => {
    try {
      const res = await getProducts()
      setProducts(res.data)
    } catch { setError('Failed to load products') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async () => {
    if (!form.name || !form.sku || !form.price) return setError('Name, SKU and Price are required')
    try {
      await createProduct({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock || '0') })
      setForm({ name: '', sku: '', description: '', price: '', stock: '' })
      setShowForm(false)
      setError('')
      load()
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to create product')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this product?')) return
    await deleteProduct(id)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>New Product</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product name" />
            </div>
            <div className="form-group">
              <label>SKU *</label>
              <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="Unique SKU" />
            </div>
            <div className="form-group">
              <label>Price *</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optional" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleSubmit}>Create Product</button>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : products.length === 0 ? (
          <div className="empty">No products yet. Add your first product!</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong>{p.description && <div style={{color:'#888',fontSize:'0.8rem'}}>{p.description}</div>}</td>
                  <td><code>{p.sku}</code></td>
                  <td>₹{p.price.toFixed(2)}</td>
                  <td className={p.stock < 5 ? 'stock-low' : 'stock-ok'}>{p.stock} units</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}