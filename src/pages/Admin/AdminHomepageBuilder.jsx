import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { 
  Save, ArrowUp, ArrowDown, Eye, EyeOff, Layout, FileText, Image, 
  Star, Plus, Trash2, Edit2, CheckCircle, RefreshCw, HelpCircle, Layers, Info, Compass
} from 'lucide-react';
import './Admin.css';

export default function AdminHomepageBuilder() {
  const { 
    homepageContent, updateHomepage, 
    products, updateProduct, 
    trails, updateTrail, 
    journals, updateJournal 
  } = useCMS();

  const [activeTab, setActiveTab] = useState('sections'); // 'sections', 'hero-footer', 'features', 'stats-testimonials', 'featured-items'
  
  // Local drafts of form data to allow "Save" actions
  const [heroForm, setHeroForm] = useState(homepageContent.hero);
  const [footerForm, setFooterForm] = useState(homepageContent.footer);
  const [featuresForm, setFeaturesForm] = useState(homepageContent.features);
  const [statsForm, setStatsForm] = useState(homepageContent.statistics);
  const [testimonialsForm, setTestimonialsForm] = useState(homepageContent.testimonials);
  const [sectionsForm, setSectionsForm] = useState(homepageContent.sections);

  // Local drafts for Navbar & Footer Settings
  const [navbarVisibility, setNavbarVisibility] = useState(homepageContent.navbar?.menuVisibility || {
    explore: true,
    track: true,
    community: true,
    shop: true,
    trekBuddy: true,
    moreDropdown: true
  });
  const [navbarLinks, setNavbarLinks] = useState(homepageContent.navbar?.links || []);
  const [socialLinks, setSocialLinks] = useState(homepageContent.footer?.socialLinks || []);
  const [footerText, setFooterText] = useState(homepageContent.footer?.footerText || "");

  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  // Trigger Save to Context
  const triggerSave = (type, data) => {
    updateHomepage({ [type]: data });
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 3000);
  };

  // Section Ordering Helpers
  const moveSection = (index, direction) => {
    const newSections = [...sectionsForm];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;
    
    // Swap
    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;
    
    setSectionsForm(newSections);
    triggerSave('sections', newSections);
  };

  const toggleSectionVisibility = (index) => {
    const newSections = [...sectionsForm];
    newSections[index].enabled = !newSections[index].enabled;
    setSectionsForm(newSections);
    triggerSave('sections', newSections);
  };

  // Hero & Footer Updates
  const handleHeroSubmit = (e) => {
    e.preventDefault();
    triggerSave('hero', heroForm);
  };

  const handleFooterSubmit = (e) => {
    e.preventDefault();
    triggerSave('footer', footerForm);
  };

  // Features List Edit
  const handleFeatureChange = (id, field, value) => {
    const updated = featuresForm.map(f => f.id === id ? { ...f, [field]: value } : f);
    setFeaturesForm(updated);
    triggerSave('features', updated);
  };

  // Stats List Edit
  const handleStatChange = (id, field, value) => {
    const updated = statsForm.map(s => s.id === id ? { ...s, [field]: value } : s);
    setStatsForm(updated);
    triggerSave('statistics', updated);
  };

  // Testimonials list CRUD
  const handleTestimonialChange = (id, field, value) => {
    const updated = testimonialsForm.map(t => t.id === id ? { ...t, [field]: value } : t);
    setTestimonialsForm(updated);
  };

  const saveTestimonials = () => {
    triggerSave('testimonials', testimonialsForm);
  };

  const handleAddTestimonial = () => {
    const newTest = {
      id: `test-${Date.now()}`,
      rating: 5,
      quote: "New hiker testimonial review copy.",
      name: "New Hiker",
      role: "Trail Explorer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
    };
    const updated = [...testimonialsForm, newTest];
    setTestimonialsForm(updated);
    triggerSave('testimonials', updated);
  };

  const handleDeleteTestimonial = (id) => {
    if (window.confirm("Delete this testimonial from the homepage?")) {
      const updated = testimonialsForm.filter(t => t.id !== id);
      setTestimonialsForm(updated);
      triggerSave('testimonials', updated);
    }
  };

  // Featured Content Switches
  const handleToggleProductFeatured = (id, isFeatured) => {
    updateProduct(id, { isFeatured: !isFeatured });
  };

  const handleToggleTrailFeatured = (id, isFeatured) => {
    updateTrail(id, { isFeatured: !isFeatured });
  };

  const handleToggleJournalFeatured = (id, isFeatured) => {
    updateJournal(id, { isFeatured: !isFeatured });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>
            Website Content & Homepage Builder
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Design layouts, toggle sections, reorder grids, edit copywriting, and select featured adventure highlights.
          </p>
        </div>
        
        {showSaveSuccess && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--light-green)', border: '1px solid var(--border-focus)', color: 'var(--primary-green)', padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700' }} className="animate-fade-in">
            <CheckCircle size={16} /> Changes Saved Instantly Across Site!
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="admin-shop-tabs-nav" style={{ marginBottom: '5px' }}>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'sections' ? 'active' : ''}`}
          onClick={() => setActiveTab('sections')}
        >
          <Layers size={16} /> Sections Order
        </button>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'hero-footer' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero-footer')}
        >
          <FileText size={16} /> Hero & Footer Text
        </button>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'navigation' ? 'active' : ''}`}
          onClick={() => setActiveTab('navigation')}
        >
          <Compass size={16} /> Navbar & Navigation
        </button>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'features' ? 'active' : ''}`}
          onClick={() => setActiveTab('features')}
        >
          <Layout size={16} /> Core Features
        </button>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'stats-testimonials' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats-testimonials')}
        >
          <Star size={16} /> Stats & Reviews
        </button>
        <button 
          className={`admin-shop-tab-btn ${activeTab === 'featured-items' ? 'active' : ''}`}
          onClick={() => setActiveTab('featured-items')}
        >
          <Image size={16} /> Featured Spotlights
        </button>
      </div>

      {/* Tab Contents */}
      
      {/* 1. SECTIONS ORDER */}
      {activeTab === 'sections' && (
        <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Reorder Homepage Sections</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Arrange the scrolling order of the user landing page and toggle visibility filters.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '600px' }}>
            {sectionsForm.map((sec, idx) => (
              <div 
                key={sec.id}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '16px',
                  backgroundColor: 'var(--bg-light)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  opacity: sec.enabled ? 1 : 0.65,
                  transition: 'opacity 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: '800', color: 'var(--primary-green)', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--light-green)', borderRadius: '50%', fontSize: '0.8rem' }}>
                    {idx + 1}
                  </span>
                  <div>
                    <strong style={{ color: 'var(--text-dark)', fontSize: '0.9rem' }}>{sec.name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '10px' }}>[id: {sec.id}]</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Toggle Visibility */}
                  <button 
                    onClick={() => toggleSectionVisibility(idx)}
                    className="admin-bell-btn"
                    style={{ padding: '6px', color: sec.enabled ? 'var(--primary-green)' : 'var(--text-muted)' }}
                    title={sec.enabled ? "Disable section" : "Enable section"}
                  >
                    {sec.enabled ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>

                  {/* Reorder Buttons */}
                  <button 
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="admin-bell-btn"
                    style={{ padding: '6px', opacity: idx === 0 ? 0.3 : 1 }}
                    title="Move Up"
                  >
                    <ArrowUp size={18} />
                  </button>
                  <button 
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sectionsForm.length - 1}
                    className="admin-bell-btn"
                    style={{ padding: '6px', opacity: idx === sectionsForm.length - 1 ? 0.3 : 1 }}
                    title="Move Down"
                  >
                    <ArrowDown size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. HERO & FOOTER TEXT */}
      {activeTab === 'hero-footer' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
          {/* Hero Form */}
          <form className="admin-card-table-wrapper" onSubmit={handleHeroSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Image size={18} style={{ color: 'var(--primary-green)' }} /> Homepage Hero Editor
            </h3>
            
            <div>
              <label className="admin-form-label">Hero Tagline Subtitle</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={heroForm.subtitle} 
                onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Hero Main Title Banner</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={heroForm.title} 
                onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Hero Description Copy</label>
              <textarea 
                className="admin-form-input" 
                rows="4" 
                value={heroForm.description} 
                onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Background Image URL</label>
              <input 
                type="url" 
                className="admin-form-input" 
                value={heroForm.backgroundImage} 
                onChange={(e) => setHeroForm({ ...heroForm, backgroundImage: e.target.value })} 
                required
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Use an Unsplash high-res image link.</span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', gap: '6px', alignSelf: 'flex-start', marginTop: '10px' }}>
              <Save size={16} /> Save Hero Content
            </button>
          </form>

          {/* Footer Form */}
          <form className="admin-card-table-wrapper" onSubmit={handleFooterSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} style={{ color: 'var(--primary-green)' }} /> Footer Content & Contact Info
            </h3>

            <div>
              <label className="admin-form-label">Brand Description Paragraph</label>
              <textarea 
                className="admin-form-input" 
                rows="3" 
                value={footerForm.description} 
                onChange={(e) => setFooterForm({ ...footerForm, description: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Contact Email Address</label>
              <input 
                type="email" 
                className="admin-form-input" 
                value={footerForm.contactEmail} 
                onChange={(e) => setFooterForm({ ...footerForm, contactEmail: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Contact Hotline Phone</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={footerForm.contactPhone} 
                onChange={(e) => setFooterForm({ ...footerForm, contactPhone: e.target.value })} 
                required
              />
            </div>

            <div>
              <label className="admin-form-label">Headquarters Address</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={footerForm.contactAddress} 
                onChange={(e) => setFooterForm({ ...footerForm, contactAddress: e.target.value })} 
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', gap: '6px', alignSelf: 'flex-start', marginTop: '10px' }}>
              <Save size={16} /> Save Footer Data
            </button>
          </form>
        </div>
      )}

      {/* 3. CORE FEATURES */}
      {activeTab === 'features' && (
        <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Landing Page Features Directory</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Modify titles, icons, and descriptions representing the six feature blocks on the homepage.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {featuresForm.map((feat) => (
              <div 
                key={feat.id} 
                style={{ 
                  padding: '16px', 
                  backgroundColor: 'var(--bg-light)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary-green)', padding: '2px 8px', backgroundColor: 'var(--light-green)', borderRadius: '12px' }}>
                    Icon: {feat.icon}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ID: {feat.id}</span>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-dark)' }}>Feature Title</label>
                  <input 
                    type="text" 
                    className="admin-form-input" 
                    style={{ padding: '6px 10px', fontSize: '0.85rem', marginTop: '4px' }}
                    value={feat.title}
                    onChange={(e) => handleFeatureChange(feat.id, 'title', e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-dark)' }}>Description Copy</label>
                  <textarea 
                    className="admin-form-input" 
                    rows="3"
                    style={{ padding: '6px 10px', fontSize: '0.8rem', marginTop: '4px' }}
                    value={feat.description}
                    onChange={(e) => handleFeatureChange(feat.id, 'description', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. STATS & TESTIMONIALS */}
      {activeTab === 'stats-testimonials' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Stats edit card */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Statistics Counters Bar</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              {statsForm.map((stat) => (
                <div key={stat.id} style={{ padding: '15px', backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: '700' }}>Count Value</label>
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                      value={stat.number}
                      onChange={(e) => handleStatChange(stat.id, 'number', e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: '700' }}>Label Name</label>
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                      value={stat.label}
                      onChange={(e) => handleStatChange(stat.id, 'label', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials edit card */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0, fontFamily: 'var(--font-display)' }}>Hiker Review Testimonials</h3>
              <button onClick={handleAddTestimonial} className="btn btn-primary" style={{ padding: '8px 12px', fontSize: '0.8rem', gap: '4px' }}>
                <Plus size={14} /> Add Testimonial
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {testimonialsForm.map((test, index) => (
                <div 
                  key={test.id}
                  style={{ 
                    padding: '20px', 
                    backgroundColor: 'var(--bg-light)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--accent-gold)' }}>
                      Testimonial #{index + 1}
                    </span>
                    <button 
                      onClick={() => handleDeleteTestimonial(test.id)}
                      className="btn btn-danger"
                      style={{ padding: '6px', borderRadius: '6px', backgroundColor: '#FFEBEE', border: 'none', color: 'var(--danger-red)', cursor: 'pointer' }}
                      title="Delete Testimonial"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="admin-form-label">Reviewer Hiker Name</label>
                      <input 
                        type="text" 
                        className="admin-form-input" 
                        value={test.name}
                        onChange={(e) => handleTestimonialChange(test.id, 'name', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="admin-form-label">Reviewer Details/Subtitle</label>
                      <input 
                        type="text" 
                        className="admin-form-input" 
                        value={test.role}
                        onChange={(e) => handleTestimonialChange(test.id, 'role', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="admin-form-label">Hiker Rating (1-5)</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="5"
                        className="admin-form-input" 
                        value={test.rating}
                        onChange={(e) => handleTestimonialChange(test.id, 'rating', parseInt(e.target.value) || 5)}
                      />
                    </div>
                    <div>
                      <label className="admin-form-label">Avatar Image URL</label>
                      <input 
                        type="url" 
                        className="admin-form-input" 
                        value={test.avatar}
                        onChange={(e) => handleTestimonialChange(test.id, 'avatar', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="admin-form-label">Testimonial Quote Block</label>
                    <textarea 
                      className="admin-form-input" 
                      rows="3"
                      value={test.quote}
                      onChange={(e) => handleTestimonialChange(test.id, 'quote', e.target.value)}
                    />
                  </div>

                  <button 
                    onClick={saveTestimonials} 
                    className="btn btn-secondary" 
                    style={{ width: 'fit-content', gap: '4px', padding: '8px 12px', fontSize: '0.8rem', backgroundColor: 'var(--primary-green)', color: 'var(--white)', border: 'none' }}
                  >
                    <Save size={14} /> Save Testimonial #{index + 1} Changes
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. FEATURED SPOTLIGHTS SELECTOR */}
      {activeTab === 'featured-items' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Featured Trails */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Featured Scenic Trails</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Select which verified trails are showcased directly in the popular routes slider on the homepage.
            </p>
            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Trail Name</th>
                    <th>Region Location</th>
                    <th>Distance & Difficulty</th>
                    <th>Highlight Feature Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trails.filter(t => !t.isDeleted).map(trail => (
                    <tr key={trail.id}>
                      <td><strong>{trail.name}</strong></td>
                      <td>{trail.region || 'Pacific Northwest'}</td>
                      <td>{trail.distance} km | {trail.difficulty}</td>
                      <td>
                        <button 
                          onClick={() => handleToggleTrailFeatured(trail.id, trail.isFeatured)}
                          className={`btn ${trail.isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '4px 10px', fontSize: '0.75rem', backgroundColor: trail.isFeatured ? 'var(--primary-green)' : 'transparent', color: trail.isFeatured ? 'var(--white)' : 'var(--text-muted)', border: trail.isFeatured ? 'none' : '1px solid var(--border-color)' }}
                        >
                          {trail.isFeatured ? '★ Featured' : '☆ Feature Item'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Featured Products */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Featured Shop Gear</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Select which equipment products are displayed in the homepage marketplace featured catalog.
            </p>
            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Gear Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Highlight Feature Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.filter(p => !p.isDeleted).map(prod => (
                    <tr key={prod.id}>
                      <td><strong>{prod.name}</strong></td>
                      <td>{prod.category}</td>
                      <td>${(prod.discountPrice || prod.price).toFixed(2)}</td>
                      <td>
                        <button 
                          onClick={() => handleToggleProductFeatured(prod.id, prod.isFeatured)}
                          className={`btn ${prod.isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '4px 10px', fontSize: '0.75rem', backgroundColor: prod.isFeatured ? 'var(--primary-green)' : 'transparent', color: prod.isFeatured ? 'var(--white)' : 'var(--text-muted)', border: prod.isFeatured ? 'none' : '1px solid var(--border-color)' }}
                        >
                          {prod.isFeatured ? '★ Featured' : '☆ Feature Item'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Featured Journals */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Featured Journals & Stories</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Select journals or hiker stories to feature.
            </p>
            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Journal Title</th>
                    <th>Author</th>
                    <th>Difficulty / Date</th>
                    <th>Highlight Feature Status</th>
                  </tr>
                </thead>
                <tbody>
                  {journals.filter(j => !j.isDeleted).map(journ => (
                    <tr key={journ.id}>
                      <td><strong>{journ.title}</strong></td>
                      <td>{journ.author || 'Anonymous'}</td>
                      <td>{journ.difficulty} | {journ.date}</td>
                      <td>
                        <button 
                          onClick={() => handleToggleJournalFeatured(journ.id, journ.isFeatured)}
                          className={`btn ${journ.isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '4px 10px', fontSize: '0.75rem', backgroundColor: journ.isFeatured ? 'var(--primary-green)' : 'transparent', color: journ.isFeatured ? 'var(--white)' : 'var(--text-muted)', border: journ.isFeatured ? 'none' : '1px solid var(--border-color)' }}
                        >
                          {journ.isFeatured ? '★ Featured' : '☆ Feature Item'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 6. NAVBAR & NAVIGATION */}
      {activeTab === 'navigation' && (
        <form onSubmit={(e) => {
          e.preventDefault();
          updateHomepage({
            navbar: {
              menuVisibility: navbarVisibility,
              links: navbarLinks
            },
            footer: {
              ...homepageContent.footer,
              socialLinks: socialLinks,
              footerText: footerText
            }
          });
          setShowSaveSuccess(true);
          setTimeout(() => setShowSaveSuccess(false), 3000);
        }} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Menu Visibility Card */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Navbar Menu Visibility</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Toggle visibility of main navigation menu items in the header.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
              {Object.keys(navbarVisibility).map((key) => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <input 
                    type="checkbox" 
                    id={`vis-${key}`} 
                    checked={navbarVisibility[key]} 
                    onChange={(e) => setNavbarVisibility({ ...navbarVisibility, [key]: e.target.checked })}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <label htmlFor={`vis-${key}`} style={{ fontSize: '0.85rem', textTransform: 'capitalize', cursor: 'pointer', fontWeight: '600' }}>
                    {key.replace(/([A-Z])/g, ' $1')}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Links Card */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', margin: 0 }}>Header Navigation Links</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                  Customize page router links and their associated icons.
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setNavbarLinks([...navbarLinks, { label: 'New Link', path: '/new-path', icon: 'Compass' }])}
                className="btn btn-primary" 
                style={{ padding: '6px 12px', fontSize: '0.78rem', gap: '4px' }}
              >
                <Plus size={14} /> Add Link
              </button>
            </div>

            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Display Label</th>
                    <th>Target Path</th>
                    <th>Lucide Icon Choice</th>
                    <th style={{ width: '80px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {navbarLinks.map((link, idx) => (
                    <tr key={idx}>
                      <td>
                        <input 
                          type="text" 
                          className="admin-form-input" 
                          value={link.label} 
                          onChange={(e) => {
                            const newLinks = [...navbarLinks];
                            newLinks[idx].label = e.target.value;
                            setNavbarLinks(newLinks);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          className="admin-form-input" 
                          value={link.path} 
                          onChange={(e) => {
                            const newLinks = [...navbarLinks];
                            newLinks[idx].path = e.target.value;
                            setNavbarLinks(newLinks);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        />
                      </td>
                      <td>
                        <select 
                          className="admin-form-input"
                          value={link.icon} 
                          onChange={(e) => {
                            const newLinks = [...navbarLinks];
                            newLinks[idx].icon = e.target.value;
                            setNavbarLinks(newLinks);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        >
                          <option value="Compass">Compass (Explore)</option>
                          <option value="Activity">Activity (Track)</option>
                          <option value="Users">Users (Community)</option>
                          <option value="ShoppingBag">ShoppingBag (Shop)</option>
                          <option value="Calendar">Calendar (Events)</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          type="button" 
                          onClick={() => setNavbarLinks(navbarLinks.filter((_, i) => i !== idx))}
                          className="btn btn-secondary btn-icon"
                          style={{ width: '30px', height: '30px' }}
                        >
                          <Trash2 size={12} style={{ color: 'var(--danger-red)' }} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Social Links & Custom Copyright Text Card */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', margin: 0 }}>Footer Social Media Profiles</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                  Customize the links displayed in the footer socials panel.
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setSocialLinks([...socialLinks, { platform: 'New Platform', url: 'https://', icon: 'MessageSquare' }])}
                className="btn btn-primary" 
                style={{ padding: '6px 12px', fontSize: '0.78rem', gap: '4px' }}
              >
                <Plus size={14} /> Add Social Link
              </button>
            </div>

            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Profile URL</th>
                    <th>Icon Choice</th>
                    <th style={{ width: '80px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {socialLinks.map((soc, idx) => (
                    <tr key={idx}>
                      <td>
                        <input 
                          type="text" 
                          className="admin-form-input" 
                          value={soc.platform} 
                          onChange={(e) => {
                            const newSocs = [...socialLinks];
                            newSocs[idx].platform = e.target.value;
                            setSocialLinks(newSocs);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        />
                      </td>
                      <td>
                        <input 
                          type="url" 
                          className="admin-form-input" 
                          value={soc.url} 
                          onChange={(e) => {
                            const newSocs = [...socialLinks];
                            newSocs[idx].url = e.target.value;
                            setSocialLinks(newSocs);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        />
                      </td>
                      <td>
                        <select 
                          className="admin-form-input"
                          value={soc.icon} 
                          onChange={(e) => {
                            const newSocs = [...socialLinks];
                            newSocs[idx].icon = e.target.value;
                            setSocialLinks(newSocs);
                          }}
                          style={{ padding: '4px 8px', fontSize: '0.82rem' }}
                        >
                          <option value="MessageSquare">MessageSquare (Twitter/X)</option>
                          <option value="Camera">Camera (Instagram)</option>
                          <option value="Globe">Globe (Website/Github)</option>
                          <option value="Mail">Mail (Email)</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          type="button" 
                          onClick={() => setSocialLinks(socialLinks.filter((_, i) => i !== idx))}
                          className="btn btn-secondary btn-icon"
                          style={{ width: '30px', height: '30px' }}
                        >
                          <Trash2 size={12} style={{ color: 'var(--danger-red)' }} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '20px' }}>
              <label className="admin-form-label" style={{ fontWeight: '750' }}>Copyright Disclaimer Footer Text</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={footerText} 
                onChange={(e) => setFooterText(e.target.value)} 
                placeholder="e.g. © 2026 HYKR Alliance. All rights reserved."
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary animate-fade-in" style={{ width: 'fit-content', gap: '6px', padding: '10px 20px', alignSelf: 'flex-start' }}>
            <Save size={16} /> Save Navigation & Footer Settings
          </button>
        </form>
      )}

    </div>
  );
}
