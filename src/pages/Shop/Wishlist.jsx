import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, ShoppingBag } from 'lucide-react';
import './Shop.css';

export default function Wishlist({ 
  wishlist, 
  onRemoveFromWishlist, 
  onMoveToCart 
}) {
  const navigate = useNavigate();

  return (
    <div className="shop-page-wrapper animate-fade-in">
      <div className="container">
        
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '800', marginBottom: '24px' }}>
          Your Equipment Wishlist
        </h1>

        {wishlist.length === 0 ? (
          <div className="hykr-card text-center" style={{ padding: '60px var(--space-lg)' }}>
            <div style={{ fontSize: '3rem', color: 'var(--shop-red)', marginBottom: '16px' }}>❤️</div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Your Wishlist is Empty</h3>
            <p style={{ color: 'var(--shop-text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              Keep track of elite trekking poles, tents, and safety gear you plan to acquire.
            </p>
            <Link to="/shop" className="btn btn-primary">
              <ShoppingBag size={16} /> Explore Outdoor Gear
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {wishlist.map((product) => {
              const finalPrice = product.discountPrice || product.price;
              const hasDiscount = product.discountPrice !== null;

              return (
                <div className="product-card" key={product.id}>
                  
                  {/* Remove Button */}
                  <button 
                    className="product-card-wishlist-btn active"
                    onClick={() => onRemoveFromWishlist(product.id)}
                    title="Remove from Wishlist"
                  >
                    <Trash2 size={16} />
                  </button>

                  <div className="product-card-img-wrapper" onClick={() => navigate(`/shop/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                    <img src={product.images[0]} alt={product.name} className="product-card-img" />
                  </div>

                  <span className="product-card-category">{product.category}</span>
                  <h3 
                    className="product-card-name" 
                    onClick={() => navigate(`/shop/product/${product.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    {product.name}
                  </h3>

                  <div className="product-card-footer" style={{ marginTop: 'auto' }}>
                    <div className="product-card-price-box">
                      {hasDiscount && (
                        <span className="product-card-old-price">${product.price.toFixed(2)}</span>
                      )}
                      <span className="product-card-price">${finalPrice.toFixed(2)}</span>
                    </div>

                    <button 
                      className="btn btn-primary"
                      style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.8rem', gap: '6px' }}
                      onClick={() => onMoveToCart(product)}
                      disabled={product.stockQuantity <= 0}
                    >
                      <ShoppingCart size={14} /> Move to Cart
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
