import React, { useState, useEffect } from 'react';
import { BookOpen, Image, Star, Plus } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import './Journal.css';

export default function Journal({ user, onAwardXP }) {
  const { trails, journals, addJournal } = useCMS();
  
  // Filter active, published trails and journals
  const activeTrails = trails.filter(t => !t.isDeleted && t.status === 'published');
  const activeJournals = journals.filter(j => !j.isDeleted && j.status === 'published');

  // Form States
  const [trailName, setTrailName] = useState('');
  const [title, setTitle] = useState('');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [photoBase64, setPhotoBase64] = useState('');

  useEffect(() => {
    if (activeTrails.length > 0 && !trailName) {
      setTrailName(activeTrails[0].name);
    }
  }, [activeTrails, trailName]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhotoBase64(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleJournalSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newPost = {
      id: `journal-${Date.now()}`,
      author: user?.name || "Alex Thorne",
      authorAvatar: user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      trailName: trailName,
      title: title,
      rating: rating,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      content: content,
      imageUrl: photoBase64 || "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=600&auto=format&fit=crop&q=80"
    };

    addJournal(newPost);
    onAwardXP(250);

    alert("🌲 Trek Journal published to community feed! Earned +250 XP!");

    // Reset Form
    setTitle('');
    setContent('');
    setPhotoBase64('');
    setRating(5);
    setTrailName(activeTrails[0]?.name || '');
  };

  return (
    <div className="container journal-page-container animate-fade-in">
      
      {/* 1. Left Column: Post new journal form */}
      <div className="hykr-card" style={{ height: 'fit-content' }}>
        <h3 className="widget-title">
          <BookOpen size={20} style={{ color: 'var(--primary-green)' }} />
          Log Adventure
        </h3>
        
        <form onSubmit={handleJournalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Trek Destination</label>
            <select 
              className="form-control" 
              value={trailName} 
              onChange={(e) => setTrailName(e.target.value)}
            >
              {activeTrails.map(t => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Entry Title</label>
            <input 
              type="text" 
              className="form-control" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Challenging peaks and high snowpacks..."
              required 
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Experience Rating</label>
            <select 
              className="form-control" 
              value={rating} 
              onChange={(e) => setRating(parseInt(e.target.value))}
            >
              <option value="5">⭐⭐⭐⭐⭐ (Outstanding)</option>
              <option value="4">⭐⭐⭐⭐ (Great)</option>
              <option value="3">⭐⭐⭐ (Average)</option>
              <option value="2">⭐⭐ (Rough conditions)</option>
              <option value="1">⭐ (Poor/Hazardous)</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Trail Notes</label>
            <textarea 
              className="form-control" 
              rows="4" 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share details on trail conditions, campgrounds, and wildlife encounters..."
              required
            ></textarea>
          </div>

          {/* Media Attach button */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Attach Photo</label>
            <div className="file-upload-wrapper">
              <div className="file-upload-btn">
                <Image size={16} />
                <span>Choose Image file</span>
              </div>
              <input 
                type="file" 
                className="file-upload-input" 
                accept="image/*" 
                onChange={handlePhotoChange}
              />
            </div>
            {photoBase64 && <img src={photoBase64} alt="Preview" className="image-preview-thumbnail" />}
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Publish Post
          </button>
        </form>
      </div>

      {/* 2. Right Column: Feed log list stream */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 className="widget-title" style={{ paddingLeft: '10px', marginBottom: '20px' }}>
          <BookOpen size={20} style={{ color: 'var(--accent-gold)' }} />
          Backcountry Feed
        </h3>

        <div>
          {activeJournals.map((post) => {
            const stars = "⭐".repeat(post.rating);
            return (
              <div className="journal-post-card animate-fade-in" key={post.id}>
                
                {/* Header row */}
                <div className="journal-post-header">
                  <img 
                    src={post.authorAvatar} 
                    alt={post.author} 
                    className="journal-post-avatar" 
                  />
                  <div>
                    <span className="journal-post-author">{post.author}</span>
                    <div className="journal-post-meta">
                      <span>{post.date} &bull; 📍 {post.trailName}</span>
                    </div>
                  </div>
                  
                  <div style={{ marginLeft: 'auto', display: 'flex', color: '#FFB300', fontSize: '0.8rem' }}>
                    {stars}
                  </div>
                </div>

                {/* Content details */}
                <h4 className="journal-post-title">{post.title}</h4>
                <p className="journal-post-content">{post.content}</p>
                {post.imageUrl && <img src={post.imageUrl} alt="Hike media" className="journal-post-image" />}
                
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
