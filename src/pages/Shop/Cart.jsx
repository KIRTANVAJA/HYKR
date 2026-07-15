import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import './Shop.css';

export default function Cart({ 
  cart, 
  onUpdateCartQty, 
  onRemoveFromCart 
}) {
  const navigate = useNavigate();

  // Price calculations
  const subtotal = cart.reduce((total, item) => {
    const price = item.discountPrice || item.price;
    return total + (price * item.quantity);
  }, 0);

  const shipping = subtotal === 0 ? 0 : (subtotal >= 150 ? 0 : 15.00);
  const tax = subtotal * 0.08; // 8% sales tax
  const total = subtotal + shipping + tax;

  return (
    <div className="shop-page-wrapper animate-fade-in">
      <div className="container">
        
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '800', marginBottom: '24px' }}>
          Your Basecamp Cart
        </h1>

        {cart.length === 0 ? (
          <div className="hykr-card text-center" style={{ padding: '60px var(--space-lg)' }}>
            <div style={{ fontSize: '3rem', color: 'var(--shop-primary)', marginBottom: '16px' }}>🎒</div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Your Cart is Empty</h3>
            <p style={{ color: 'var(--shop-text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              Looks like you haven't added any trekking equipment to your bag yet.
            </p>
            <Link to="/shop" className="btn btn-primary">
              <ShoppingBag size={16} /> Browse Equipment
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            
            {/* Cart Items List */}
            <div className="cart-table-card">
              <div style={{ borderBottom: '1.5px solid var(--shop-border)', paddingBottom: '12px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700', color: 'var(--shop-text-muted)', textTransform: 'uppercase' }}>
                <span>Product Item</span>
                <span style={{ display: 'none' /* hidden for grid spacing */ }}>Details</span>
                <span>Quantity</span>
                <span>Price</span>
              </div>

              <div>
                {cart.map((item) => {
                  const finalPrice = item.discountPrice || item.price;
                  return (
                    <div className="cart-item-row" key={item.id}>
                      
                      <div className="cart-item-thumb">
                        <img src={item.images[0]} alt={item.name} />
                      </div>

                      <div className="cart-item-info">
                        <span className="cart-item-category">{item.category}</span>
                        <Link to={`/shop/product/${item.id}`} className="cart-item-name">
                          {item.name}
                        </Link>
                        <span style={{ fontSize: '0.75rem', color: 'var(--shop-text-muted)' }}>SKU: {item.sku}</span>
                      </div>

                      <div className="quantity-controller" style={{ height: '36px' }}>
                        <button 
                          className="quantity-btn" 
                          style={{ width: '28px' }}
                          onClick={() => onUpdateCartQty(item.id, item.quantity - 1)}
                        >-</button>
                        <div className="quantity-display" style={{ width: '32px', fontSize: '0.85rem' }}>{item.quantity}</div>
                        <button 
                          className="quantity-btn" 
                          style={{ width: '28px' }}
                          onClick={() => onUpdateCartQty(item.id, item.quantity + 1)}
                        >+</button>
                      </div>

                      <div className="cart-item-price">
                        ${(finalPrice * item.quantity).toFixed(2)}
                        {item.quantity > 1 && (
                          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--shop-text-muted)', fontWeight: '400' }}>
                            (${finalPrice.toFixed(2)} each)
                          </span>
                        )}
                      </div>

                      <div>
                        <button 
                          style={{ background: 'none', border: 'none', color: 'var(--shop-red)', cursor: 'pointer', display: 'flex', padding: '6px' }}
                          onClick={() => onRemoveFromCart(item.id)}
                          title="Remove gear item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/shop" style={{ fontSize: '0.85rem', color: 'var(--shop-primary)', fontWeight: '700' }}>
                  ← Continue Shopping
                </Link>
                
                <span style={{ fontSize: '0.8rem', color: 'var(--shop-text-muted)' }}>
                  Taxes and shipping calculated in summary panel
                </span>
              </div>
            </div>

            {/* Cart Summary */}
            <div className="summary-card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: '800', marginBottom: '16px', borderBottom: '1.5px solid var(--shop-border)', paddingBottom: '8px' }}>
                Order Summary
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>

                <div className="summary-row">
                  <span>Shipping Cost:</span>
                  {shipping === 0 ? (
                    <strong style={{ color: 'var(--shop-primary)' }}>FREE</strong>
                  ) : (
                    <strong>${shipping.toFixed(2)}</strong>
                  )}
                </div>

                {shipping > 0 && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--shop-text-muted)', marginTop: '-8px', marginBottom: '8px' }}>
                    Add <strong>${(150 - subtotal).toFixed(2)}</strong> more to unlock FREE shipping!
                  </div>
                )}

                <div className="summary-row">
                  <span>Estimated Tax (8%):</span>
                  <strong>${tax.toFixed(2)}</strong>
                </div>

                <div className="summary-total-row">
                  <span>Total Cost:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button 
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '20px', height: '46px', gap: '8px' }}
                onClick={() => navigate('/shop/checkout')}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>

              <div style={{ marginTop: '16px', fontSize: '0.72rem', color: 'var(--shop-text-muted)', textAlign: 'center', lineHeight: '1.4' }}>
                🔒 <strong>Secured Checkout Simulator.</strong><br />
                No actual payments or card details are processed.
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
