import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, Calendar, ShoppingBag, CheckCircle, Package } from 'lucide-react';
import './Shop.css';

export default function Checkout({ 
  cart, 
  orders, 
  onPlaceOrder, 
  onClearCart 
}) {
  const navigate = useNavigate();

  // Shipping Form States
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('card'); // card, paypal, hikerpoints

  // Checkout Success State
  const [placedOrder, setPlacedOrder] = useState(null);

  // Price calculations
  const subtotal = cart.reduce((total, item) => {
    const price = item.discountPrice || item.price;
    return total + (price * item.quantity);
  }, 0);
  const shipping = subtotal >= 150 ? 0 : 15.00;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const newOrder = {
      orderId: "HYKR-" + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      customerName: fullName,
      customerEmail: email,
      customerPhone: phone,
      shippingAddress: `${address}, ${city}, ${state} - ${zip}`,
      paymentMethod: paymentMethod === 'card' ? 'Credit Card' : (paymentMethod === 'paypal' ? 'PayPal' : 'Hiker XP points Pay'),
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.discountPrice || item.price,
        quantity: item.quantity,
        sku: item.sku,
        image: item.images[0]
      })),
      subtotal,
      shipping,
      tax,
      total,
      status: 'pending' // pending, processed, dispatched, delivered, canceled
    };

    onPlaceOrder(newOrder);
    setPlacedOrder(newOrder);
    onClearCart();
  };

  if (placedOrder) {
    return (
      <div className="shop-page-wrapper animate-fade-in">
        <div className="order-success-container">
          <div className="success-icon-badge">
            <CheckCircle size={40} />
          </div>
          
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: '800', color: 'var(--shop-primary)' }}>
            Order Confirmed!
          </h1>
          
          <p style={{ color: 'var(--shop-text-muted)', fontSize: '0.88rem', maxWidth: '440px', margin: '0 auto' }}>
            Thank you for shopping at the HYKR Store! Your expedition gear preparation is in progress.
          </p>

          <div className="hykr-card" style={{ width: '100%', padding: '16px', backgroundColor: 'var(--shop-bg-light)', border: '1px solid var(--shop-border)', textAlign: 'left', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--shop-border)', paddingBottom: '6px' }}>
              <span>Order Number:</span>
              <strong>{placedOrder.orderId}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--shop-border)', paddingBottom: '6px' }}>
              <span>Order Date:</span>
              <strong>{placedOrder.date}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--shop-border)', paddingBottom: '6px' }}>
              <span>Ship To:</span>
              <strong>{placedOrder.customerName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--shop-border)', paddingBottom: '6px' }}>
              <span>Items Count:</span>
              <strong>{placedOrder.items.reduce((sum, i) => sum + i.quantity, 0)} items</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
              <span>Grand Total:</span>
              <strong style={{ color: 'var(--shop-primary)', fontSize: '0.95rem' }}>${placedOrder.total.toFixed(2)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '10px' }}>
            <button 
              className="btn btn-secondary"
              style={{ flex: 1, padding: '10px' }}
              onClick={() => {
                setPlacedOrder(null);
                navigate('/shop');
              }}
            >
              Back to Store
            </button>

            <button 
              className="btn btn-primary"
              style={{ flex: 1, padding: '10px' }}
              onClick={() => setPlacedOrder(null)}
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-page-wrapper animate-fade-in">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '800', borderBottom: '1px solid var(--shop-border)', paddingBottom: '12px' }}>
          Secure Checkout & Order Center
        </h1>

        {/* 1. Main Checkout Form Grid */}
        <div className="checkout-grid">
          
          {/* Shipping Form */}
          <div className="checkout-card">
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No Items to Checkout</h3>
                <p style={{ color: 'var(--shop-text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>Your shopping cart is empty.</p>
                <Link to="/shop" className="btn btn-primary">Browse Equipment</Link>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Section 1: Customer Details */}
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: '750', marginBottom: '14px', color: 'var(--shop-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Truck size={16} /> 1. Shipping Address
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Full Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>

                    <div className="admin-form-grid">
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Email Address</label>
                        <input 
                          type="email" 
                          className="form-control" 
                          required 
                          placeholder="john@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Phone Number</label>
                        <input 
                          type="tel" 
                          className="form-control" 
                          required 
                          placeholder="+1 (555) 019-2834"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Street Address</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        placeholder="123 Mountain Vista Dr"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">City</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          placeholder="Seattle"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">State</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          placeholder="WA"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">ZIP Code</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          placeholder="98101"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Payment Selector */}
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: '750', marginBottom: '14px', color: 'var(--shop-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CreditCard size={16} /> 2. Payment Method
                  </h3>
                  
                  <div className="payment-methods-grid">
                    <div 
                      className={`payment-method-box ${paymentMethod === 'card' ? 'selected' : ''}`}
                      onClick={() => setSortBy && setPaymentMethod('card')}
                    >
                      <CreditCard size={20} />
                      <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>Credit Card</span>
                    </div>

                    <div 
                      className={`payment-method-box ${paymentMethod === 'paypal' ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod('paypal')}
                    >
                      <span style={{ fontSize: '1.1rem', fontWeight: '800', fontStyle: 'italic', color: '#003087' }}>PayPal</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>PayPal Wallet</span>
                    </div>

                    <div 
                      className={`payment-method-box ${paymentMethod === 'hikerpoints' ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod('hikerpoints')}
                    >
                      <span style={{ fontSize: '1.1rem' }}>🧗</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>Hiker XP Pay</span>
                    </div>
                  </div>

                  {paymentMethod === 'card' && (
                    <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'var(--shop-bg-light)', borderRadius: '8px', border: '1px solid var(--shop-border)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>Card Number</label>
                        <input type="text" className="form-control" placeholder="4111 2222 3333 4444" defaultValue="4111222233334444" disabled style={{ fontSize: '0.85rem' }} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.7rem' }}>Expiry Date</label>
                          <input type="text" className="form-control" placeholder="MM/YY" defaultValue="12/28" disabled style={{ fontSize: '0.85rem' }} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.7rem' }}>CVV</label>
                          <input type="password" className="form-control" placeholder="***" defaultValue="123" disabled style={{ fontSize: '0.85rem' }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'hikerpoints' && (
                    <div style={{ marginTop: '16px', padding: '14px', backgroundColor: '#E8F5E9', border: '1px solid var(--border-focus)', borderRadius: '8px', color: 'var(--primary-green)', fontSize: '0.78rem', lineHeight: '1.4' }}>
                      🌟 <strong>Simulated Loyalty Points!</strong> You are paying with Hiker Experience Points. The order will be approved instantly with mock points deduction.
                    </div>
                  )}
                </div>

                {/* Submit Action */}
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ width: '100%', height: '48px', fontSize: '1rem' }}
                >
                  Place Simulated Order (${total.toFixed(2)})
                </button>

              </form>
            )}
          </div>

          {/* Cart Items Summary */}
          <div className="summary-card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: '800', marginBottom: '16px', borderBottom: '1.5px solid var(--shop-border)', paddingBottom: '8px' }}>
              Your Items
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '200px', overflowY: 'auto', marginBottom: '16px', paddingRight: '4px' }}>
              {cart.map((item) => {
                const finalP = item.discountPrice || item.price;
                return (
                  <div key={item.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.8rem' }}>
                    <img src={item.images[0]} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--shop-border)' }} />
                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                      <span style={{ fontWeight: '700', display: 'block', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{item.name}</span>
                      <span style={{ color: 'var(--shop-text-muted)' }}>Qty: {item.quantity} x ${finalP.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ borderTop: '1.5px solid var(--shop-border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <div className="summary-row" style={{ marginBottom: 0 }}>
                <span>Subtotal:</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>
              <div className="summary-row" style={{ marginBottom: 0 }}>
                <span>Shipping:</span>
                <strong>${shipping.toFixed(2)}</strong>
              </div>
              <div className="summary-row" style={{ marginBottom: 0 }}>
                <span>Estimated Tax:</span>
                <strong>${tax.toFixed(2)}</strong>
              </div>
              <div className="summary-total-row">
                <span>Grand Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>

        {/* 2. Order History Segment */}
        <div style={{ marginTop: '32px', borderTop: '1.5px solid var(--shop-border)', paddingTop: '32px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={22} style={{ color: 'var(--shop-primary)' }} /> Order History & Telemetry
          </h2>
          
          {orders.length === 0 ? (
            <div className="hykr-card text-center" style={{ padding: '24px', backgroundColor: 'var(--white)', color: 'var(--shop-text-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>
              No orders placed yet. Placed orders will log here and inside the Admin Dashboard.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[...orders].reverse().map((ord, idx) => (
                <div key={idx} className="hykr-card" style={{ padding: '16px', backgroundColor: 'var(--white)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  
                  {/* Order Meta row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--shop-border)', paddingBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--shop-primary)' }}>Order ID: {ord.orderId}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--shop-text-muted)', marginLeft: '12px' }}>Placed on: {ord.date}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className={`admin-status-badge ${ord.status === 'delivered' ? 'badge-resolved' : (ord.status === 'canceled' ? 'badge-suspended' : 'badge-pending')}`} style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                        {ord.status}
                      </span>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--shop-primary)' }}>${ord.total.toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* Order Items grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
                    {ord.items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.78rem', backgroundColor: 'var(--shop-bg-light)', padding: '6px', borderRadius: '6px', border: '1px solid var(--shop-border)' }}>
                        <img src={item.image} alt={item.name} style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }} />
                        <div style={{ minWidth: 0, flexGrow: 1 }}>
                          <span style={{ fontWeight: '700', display: 'block', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{item.name}</span>
                          <span style={{ color: 'var(--shop-text-muted)' }}>{item.quantity} x ${item.price.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery address */}
                  <div style={{ fontSize: '0.75rem', color: 'var(--shop-text-muted)' }}>
                    📦 <strong>Shipping Address:</strong> {ord.shippingAddress} | 💳 <strong>Paid via:</strong> {ord.paymentMethod}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
