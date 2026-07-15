import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import logoImg from './assets/logo.png';

// Pages imports
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Profile from './pages/Profile/Profile';
import Trails from './pages/Trails/Trails';
import Passport from './pages/Passport/Passport';
import Journal from './pages/Journal/Journal';
import Community from './pages/Community/Community';
import SOS from './pages/SOS/SOS';
import NotFound from './pages/NotFound/NotFound';

// New standalone pages
import DigitalID from './pages/DigitalID/DigitalID';
import Achievements from './pages/Achievements/Achievements';
import GPSTracking from './pages/GPSTracking/GPSTracking';
import Weather from './pages/Weather/Weather';
import RoutePlanner from './pages/RoutePlanner/RoutePlanner';
import Analytics from './pages/Analytics/Analytics';
import Settings from './pages/Settings/Settings';
import Events from './pages/Events/Events';

// Shop Pages
import Shop from './pages/Shop/Shop';
import ProductDetails from './pages/Shop/ProductDetails';
import Cart from './pages/Shop/Cart';
import Wishlist from './pages/Shop/Wishlist';
import Checkout from './pages/Shop/Checkout';

// Trek Buddy Pages
import TrekBuddy from './pages/TrekBuddy/TrekBuddy';

// Admin Pages
import AdminLogin from './pages/Admin/AdminLogin';
import AdminLayout from './pages/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminTrails from './pages/Admin/AdminTrails';
import AdminCommunity from './pages/Admin/AdminCommunity';
import AdminSOS from './pages/Admin/AdminSOS';
import AdminAnalytics from './pages/Admin/AdminAnalytics';
import AdminSettings from './pages/Admin/AdminSettings';
import AdminProducts from './pages/Admin/AdminProducts';
import AdminHomepageBuilder from './pages/Admin/AdminHomepageBuilder';

// CMS Context & Hooks
import { CMSProvider, useCMS } from './context/CMSContext';

function AppContent() {
  const {
    user, setUser,
    users,
    trails, setTrails,
    completedHikes, setCompletedHikes,
    bookings, setBookings,
    badges, setBadges,
    journals, setJournals,
    settings, setSettings,
    products, setProducts,
    shopCategories, setShopCategories,
    cart, setCart,
    wishlist, setWishlist,
    orders, setOrders,
    
    // Buddy States
    buddyAdventurers, setBuddyAdventurers,
    buddyTripRooms, setBuddyTripRooms,
    buddyChatMessages, setBuddyChatMessages,
    buddyFeedPosts, setBuddyFeedPosts,
    buddyReports, setBuddyReports,
    buddyJoinRequests, setBuddyJoinRequests,
    buddyFollows, setBuddyFollows,
  } = useCMS();

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Cart operations
  const handleAddToCart = (product, quantity) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: Math.min(product.stockQuantity, item.quantity + quantity) } 
            : item
        );
      }
      return [...prevCart, { ...product, quantity }];
    });
  };

  const handleUpdateCartQty = (id, quantity) => {
    if (quantity <= 0) {
      handleRemoveFromCart(id);
      return;
    }
    const product = products.find(p => p.id === id);
    const maxStock = product ? product.stockQuantity : 99;
    setCart(prevCart => prevCart.map(item => 
      item.id === id ? { ...item, quantity: Math.min(maxStock, quantity) } : item
    ));
  };

  const handleRemoveFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Wishlist operations
  const handleToggleWishlist = (product) => {
    setWishlist(prevWishlist => {
      const exists = prevWishlist.some(item => item.id === product.id);
      if (exists) {
        return prevWishlist.filter(item => item.id !== product.id);
      }
      return [...prevWishlist, product];
    });
  };

  const handleRemoveFromWishlist = (id) => {
    setWishlist(prevWishlist => prevWishlist.filter(item => item.id !== id));
  };

  const handleMoveWishlistToCart = (product) => {
    handleAddToCart(product, 1);
    handleRemoveFromWishlist(product.id);
  };

  // Checkout operations
  const handlePlaceOrder = (newOrder) => {
    // Deduct stock levels for items
    const updatedProducts = products.map(p => {
      const purchasedItem = newOrder.items.find(item => item.id === p.id);
      if (purchasedItem) {
        return {
          ...p,
          stockQuantity: Math.max(0, p.stockQuantity - purchasedItem.quantity)
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    setOrders([...orders, newOrder]);
  };

  // Trek Buddy request handlers
  const handleAcceptBuddyRequest = (requestId) => {
    const request = buddyJoinRequests.find(r => r.id === requestId);
    if (!request) return;

    // Add requesterId to members list in buddyTripRooms
    const updatedRooms = buddyTripRooms.map(room => {
      if (room.id === request.roomId) {
        if (!room.members.includes(request.requesterId)) {
          return {
            ...room,
            members: [...room.members, request.requesterId]
          };
        }
      }
      return room;
    });

    setBuddyTripRooms(updatedRooms);
    setBuddyJoinRequests(buddyJoinRequests.map(r => r.id === requestId ? { ...r, status: 'approved' } : r));
    alert(`Joined ${request.requesterName} into expedition group for ${request.trekName}.`);
  };

  const handleDeclineBuddyRequest = (requestId) => {
    setBuddyJoinRequests(buddyJoinRequests.map(r => r.id === requestId ? { ...r, status: 'declined' } : r));
  };

  // Authentication callbacks
  const handleLogin = (identifier, password) => {
    const foundUser = users.find(u => 
      (u.name.toLowerCase() === identifier.toLowerCase() || u.email.toLowerCase() === identifier.toLowerCase()) && 
      u.password === password
    );
    if (!foundUser) {
      alert("❌ Invalid credentials! Please check your hiker name/email and password.");
      return false;
    }
    if (foundUser.status === 'suspended') {
      alert("⚠️ Access Denied! Your hiker account has been suspended by park administration.");
      return false;
    }
    setUser(foundUser);
    return true;
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleRegister = (name, email, phone, password) => {
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase() || u.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      alert("❌ Hiker name or email already registered!");
      return false;
    }
    const newUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      phone,
      password,
      rank: "Mountain Novice",
      level: 1,
      currentXp: 0,
      nextXp: 1000,
      bloodType: "A-Positive",
      medicalNotes: "No major allergies listed.",
      permitsApproved: 0,
      status: "active",
      isVerified: false
    };
    setUser(newUser);
    return true;
  };

  // Sync profile changes and level ups back to users database
  React.useEffect(() => {
    if (user && users) {
      const match = users.find(u => u.id === user.id || u.email === user.email);
      if (match) {
        const hasChanges = Object.keys(user).some(key => user[key] !== match[key]);
        if (hasChanges) {
          setUser(user => user); // Keep reference
        }
      }
    }
  }, [user]);

  // Automatic logout for suspended users
  React.useEffect(() => {
    if (user && users) {
      const match = users.find(u => u.id === user.id || u.email === user.email);
      if (match && match.status === 'suspended') {
        alert("🚨 Your account has been suspended. Logging out...");
        setUser(null);
      }
    }
  }, [users, user]);

  // Add Hiker Experience points
  const handleAddXP = (amount) => {
    if (!user) return;
    
    let currentXp = user.currentXp + amount;
    let level = user.level;
    let nextXp = user.nextXp;
    let rank = user.rank;
    let levelUp = false;

    while (currentXp >= nextXp) {
      currentXp -= nextXp;
      level += 1;
      nextXp = Math.floor(level * 1000 * 1.3);
      
      // Update ranks dynamically
      if (level >= 10) rank = "Elite Alpinist";
      else if (level >= 7) rank = "Expedition Leader";
      else if (level >= 4) rank = "Mountain Scout";
      else rank = "Mountain Novice";
      levelUp = true;
    }

    setUser({
      ...user,
      currentXp,
      level,
      nextXp,
      rank
    });

    if (levelUp) {
      alert(`🎉 Milestone reached! You leveled up to Level ${level} [${rank}]!`);
    }
  };

  if (isLoading) {
    return (
      <div className="hykr-page-loader">
        <div className="loader-content">
          <img src={logoImg} alt="HYKR Logo" className="loader-logo" />
          <div className="loader-spinner"></div>
          <span className="loader-text">Loading Wilderness Ecosystem...</span>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        
        <Navbar user={user} onLogout={handleLogout} cart={cart} />
        
        <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Routes>
            {/* Landing Pages */}
            <Route path="/" element={<Home products={products} />} />
            <Route path="/events" element={<Events />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register onRegister={handleRegister} />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={user ? (
              <Dashboard 
                user={user} 
                completedHikes={completedHikes} 
                badges={badges} 
                bookings={bookings} 
                settings={settings}
                tripRooms={buddyTripRooms}
                joinRequests={buddyJoinRequests}
                adventurers={buddyAdventurers}
                onAcceptRequest={handleAcceptBuddyRequest}
                onDeclineRequest={handleDeclineBuddyRequest}
              />
            ) : <Navigate to="/login" />} />

            <Route path="/profile" element={user ? (
              <Profile 
                user={user} 
                onUpdateProfile={setUser} 
                completedHikes={completedHikes}
                trails={trails}
                badges={badges}
                settings={settings}
              />
            ) : <Navigate to="/login" />} />

            <Route path="/digital-id" element={user ? (
              <DigitalID user={user} onUpdateProfile={setUser} />
            ) : <Navigate to="/login" />} />

            <Route path="/achievements" element={user ? (
              <Achievements user={user} completedHikes={completedHikes} badges={badges} />
            ) : <Navigate to="/login" />} />

            {/* General Explorer Views */}
            <Route path="/trails" element={
              <Trails 
                user={user}
                trails={trails} 
                onSaveTrail={setTrails}
                onAwardXP={handleAddXP}
                badges={badges}
                onSaveBadges={setBadges}
              />
            } />

            <Route path="/gps-tracking" element={
              <GPSTracking 
                user={user} 
                completedHikes={completedHikes} 
                onCompleteHike={setCompletedHikes}
                onAwardXP={handleAddXP}
                badges={badges}
                onSaveBadges={setBadges}
                settings={settings}
              />
            } />

            <Route path="/track" element={
              <GPSTracking 
                user={user} 
                completedHikes={completedHikes} 
                onCompleteHike={setCompletedHikes}
                onAwardXP={handleAddXP}
                badges={badges}
                onSaveBadges={setBadges}
                settings={settings}
              />
            } />

            <Route path="/route-planner" element={
              <RoutePlanner 
                user={user}
                bookings={bookings}
                onSaveBookings={setBookings}
                onAwardXP={handleAddXP}
                badges={badges}
                onSaveBadges={setBadges}
              />
            } />

            <Route path="/analytics" element={user ? (
              <Analytics 
                completedHikes={completedHikes}
                badges={badges}
                user={user}
                settings={settings}
              />
            ) : <Navigate to="/login" />} />

            <Route path="/settings" element={
              <Settings 
                settings={settings}
                onUpdateSettings={setSettings}
              />
            } />

            <Route path="/weather" element={
              <Weather />
            } />

            <Route path="/passport" element={
              <Passport 
                user={user} 
                completedHikes={completedHikes} 
                badges={badges}
              />
            } />

            <Route path="/journal" element={
              <Journal 
                user={user} 
                journals={journals} 
                onSaveJournals={setJournals}
                onAwardXP={handleAddXP}
              />
            } />

            <Route path="/community" element={
              <Community 
                user={user} 
                bookings={bookings} 
                onSaveBookings={setBookings}
                onAwardXP={handleAddXP}
                badges={badges}
                onSaveBadges={setBadges}
              />
            } />

            <Route path="/sos" element={
              <SOS 
                user={user} 
                badges={badges}
                onSaveBadges={setBadges}
              />
            } />

            {/* HYKR Trek Gear Shop Frontend Routes */}
            <Route path="/shop" element={
              <Shop 
                products={products}
                categories={shopCategories}
                cart={cart}
                onAddToCart={handleAddToCart}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
              />
            } />

            <Route path="/shop/product/:id" element={
              <ProductDetails 
                products={products}
                onUpdateProducts={setProducts}
                onAddToCart={handleAddToCart}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
              />
            } />

            <Route path="/shop/cart" element={
              <Cart 
                cart={cart}
                onUpdateCartQty={handleUpdateCartQty}
                onRemoveFromCart={handleRemoveFromCart}
              />
            } />

            <Route path="/shop/wishlist" element={
              <Wishlist 
                wishlist={wishlist}
                onRemoveFromWishlist={handleRemoveFromWishlist}
                onMoveToCart={handleMoveWishlistToCart}
              />
            } />

            <Route path="/shop/checkout" element={
              <Checkout 
                cart={cart}
                orders={orders}
                onPlaceOrder={handlePlaceOrder}
                onClearCart={handleClearCart}
              />
            } />

            <Route path="/trek-buddy" element={
              <TrekBuddy 
                user={user}
                adventurers={buddyAdventurers}
                onUpdateAdventurers={setBuddyAdventurers}
                tripRooms={buddyTripRooms}
                onUpdateTripRooms={setBuddyTripRooms}
                chatMessages={buddyChatMessages}
                onUpdateChatMessages={setBuddyChatMessages}
                feedPosts={buddyFeedPosts}
                onUpdateFeedPosts={setBuddyFeedPosts}
                reports={buddyReports}
                onUpdateReports={setBuddyReports}
                joinRequests={buddyJoinRequests}
                onUpdateJoinRequests={setBuddyJoinRequests}
                follows={buddyFollows}
                onUpdateFollows={setBuddyFollows}
              />
            } />

            {/* Admin Dashboard Controls */}
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              
              <Route path="products" element={<AdminProducts activeSection="catalog" />} />
              <Route path="products/add" element={<AdminProducts activeSection="add" />} />
              <Route path="products/categories" element={<AdminProducts activeSection="categories" />} />
              <Route path="products/orders" element={<AdminProducts activeSection="orders" />} />
              <Route path="products/inventory" element={<AdminProducts activeSection="inventory" />} />
              
              <Route path="trails" element={<AdminTrails />} />
              <Route path="community" element={<AdminCommunity />} />
              <Route path="events" element={<AdminCommunity initialTab="events" />} />
              <Route path="sos" element={<AdminSOS />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="cms" element={<AdminHomepageBuilder />} />
              <Route path="settings" element={<AdminSettings />} />

              {/* Obsolete Sub-routes Fallback Redirects */}
              <Route path="locations" element={<Navigate to="/admin/trails" replace />} />
              <Route path="journals" element={<Navigate to="/admin/community" replace />} />
              <Route path="achievements" element={<Navigate to="/admin/users" replace />} />
              <Route path="permits" element={<Navigate to="/admin/trails" replace />} />
              <Route path="notifications" element={<Navigate to="/admin/trails" replace />} />
              <Route path="homepage-builder" element={<Navigate to="/admin/cms" replace />} />
              <Route path="trek-buddy" element={<Navigate to="/admin/community" replace />} />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        
        <Footer />
        
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <CMSProvider>
      <AppContent />
    </CMSProvider>
  );
}
