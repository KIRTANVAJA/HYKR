import React, { useState, useEffect } from 'react';
import { 
  Search, Eye, Edit2, Trash2, ShieldAlert, Award, Calendar, 
  X, Check, AlertTriangle, Zap, Plus, Save, Shield, ShieldOff
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import './Admin.css';

export default function AdminUsers() {
  const { 
    users, setUsers, updateUser, toggleSuspendUser, toggleVerifyUser,
    badges, addBadge, updateBadge, deleteBadge, settings, setSettings
  } = useCMS();

  // Tab State
  const [activeTab, setActiveTab] = useState('all'); // all, verification, suspensions, roles, achievements

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal toggles
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  // Badge Form / Modal state
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [editingBadge, setEditingBadge] = useState(null);
  const [badgeFormData, setBadgeFormData] = useState({
    name: '',
    desc: '',
    icon: '🏔️',
    xpValue: '300'
  });

  // Local state for XP Rules
  const [xpRules, setXpRules] = useState({
    xpPerKm: settings.xpPerKm || 50,
    xpPerMeter: settings.xpPerMeter || 2,
    xpPerPost: settings.xpPerPost || 50,
    xpPerJournal: settings.xpPerJournal || 150
  });

  // Sync XP Rules local state when settings from context load
  useEffect(() => {
    if (settings) {
      setXpRules({
        xpPerKm: settings.xpPerKm || 50,
        xpPerMeter: settings.xpPerMeter || 2,
        xpPerPost: settings.xpPerPost || 50,
        xpPerJournal: settings.xpPerJournal || 150
      });
    }
  }, [settings]);

  // 1. Suspend User Toggle
  const handleToggleSuspend = (userId) => {
    toggleSuspendUser(userId);
  };

  // 2. Verify User Toggle
  const handleToggleVerify = (userId) => {
    toggleVerifyUser(userId);
  };

  // 3. Delete User
  const handleDeleteUser = (userId) => {
    if (window.confirm("⚠️ Are you sure you want to delete this Hiker profile? This action is permanent!")) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  // 4. Edit User Form submit
  const handleEditUserSubmit = (e) => {
    e.preventDefault();
    updateUser(editingUser.id, editingUser);
    setEditingUser(null);
  };

  // 5. Toggle Hiker Admin Role
  const handleToggleAdminRole = (u) => {
    const isCurrentlyAdmin = u.role === 'admin';
    const newRole = isCurrentlyAdmin ? 'hiker' : 'admin';
    updateUser(u.id, { role: newRole });
    alert(`Updated ${u.name} role to: ${newRole.toUpperCase()}`);
  };

  // 6. Achievements / Badges Form Submit
  const handleBadgeSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: badgeFormData.name,
      desc: badgeFormData.desc,
      icon: badgeFormData.icon || '🏆',
      xpValue: parseInt(badgeFormData.xpValue) || 100
    };

    if (editingBadge) {
      updateBadge(editingBadge.id, payload);
      alert(`✅ Badge "${badgeFormData.name}" updated!`);
    } else {
      addBadge(payload);
      alert(`🎉 Badge "${badgeFormData.name}" added!`);
    }

    setIsBadgeModalOpen(false);
  };

  const handleOpenAddBadge = () => {
    setEditingBadge(null);
    setBadgeFormData({
      name: '',
      desc: '',
      icon: '🏔️',
      xpValue: '300'
    });
    setIsBadgeModalOpen(true);
  };

  const handleOpenEditBadge = (badge) => {
    setEditingBadge(badge);
    setBadgeFormData({
      name: badge.name,
      desc: badge.desc,
      icon: badge.icon,
      xpValue: badge.xpValue.toString()
    });
    setIsBadgeModalOpen(true);
  };

  const handleDeleteBadge = (badgeId) => {
    if (window.confirm("⚠️ Delete this achievement badge? It will disappear from all hiker trophy shelves!")) {
      deleteBadge(badgeId);
    }
  };

  // Save XP configuration settings
  const handleSaveXpRules = (e) => {
    e.preventDefault();
    setSettings(prev => ({
      ...prev,
      xpPerKm: parseInt(xpRules.xpPerKm) || 50,
      xpPerMeter: parseInt(xpRules.xpPerMeter) || 2,
      xpPerPost: parseInt(xpRules.xpPerPost) || 50,
      xpPerJournal: parseInt(xpRules.xpPerJournal) || 150
    }));
    alert("⚡ Platform XP Distribution Rules updated successfully!");
  };

  // Filtering users by active tab
  const tabFilteredUsers = users.filter(u => {
    if (activeTab === 'verification') return !u.isVerified;
    if (activeTab === 'suspensions') return u.status === 'suspended';
    return true; // For 'all' and 'roles'
  });

  // Searching users
  const searchedUsers = tabFilteredUsers.filter(u => {
    return u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
           u.phone.includes(searchQuery) ||
           u.id.includes(searchQuery);
  });

  // Mock static completed hikes to view in Details Modal
  const mockCompletedHikes = [
    { id: "h-1", trailName: "Emerald Forest Loop", distance: 4.8, duration: 5400, date: "June 02, 2026", xp: 350 },
    { id: "h-2", trailName: "Cascade Ridge Summit", distance: 9.6, duration: 12600, date: "May 29, 2026", xp: 580 },
    { id: "h-3", trailName: "Half Dome Ascent", distance: 22.5, duration: 30600, date: "May 15, 2026", xp: 850 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)', margin: 0 }}>
            Hiker Registry & Management
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Audit global user details, verify experienced hikers, configure rewards, and adjust security suspension credentials.
          </p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="admin-tabs-nav">
        <button className={`admin-tab-btn ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
          <Users size={16} /> All Hikers
        </button>
        <button className={`admin-tab-btn ${activeTab === 'verification' ? 'active' : ''}`} onClick={() => setActiveTab('verification')}>
          <Check size={16} /> Verification Center
        </button>
        <button className={`admin-tab-btn ${activeTab === 'suspensions' ? 'active' : ''}`} onClick={() => setActiveTab('suspensions')}>
          <ShieldAlert size={16} /> Suspensions
        </button>
        <button className={`admin-tab-btn ${activeTab === 'roles' ? 'active' : ''}`} onClick={() => setActiveTab('roles')}>
          <Shield size={16} /> Administrator Roles
        </button>
        <button className={`admin-tab-btn ${activeTab === 'achievements' ? 'active' : ''}`} onClick={() => setActiveTab('achievements')}>
          <Award size={16} /> Achievements & XP Rules
        </button>
      </div>

      {/* RENDER USER MANAGEMENT TABS (ALL, VERIFICATION, SUSPENSIONS, ROLES) */}
      {activeTab !== 'achievements' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row">
            <div className="admin-table-search-bar">
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search hikers by name, email, phone, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div style={{ fontSize: '0.82rem', color: 'var(--admin-text-muted)' }}>
              Showing <strong>{searchedUsers.length}</strong> Hiker Profiles
            </div>
          </div>

          {/* Table */}
          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Hiker Info</th>
                  <th>Contact Details</th>
                  <th>Rank / Level</th>
                  <th>Blood Type</th>
                  {activeTab === 'roles' ? <th>Security Role</th> : <th>Verification</th>}
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {searchedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--admin-text-muted)' }}>
                      No hikers found matching selected filter or search criteria.
                    </td>
                  </tr>
                ) : (
                  searchedUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.85rem' }}>{u.name}</strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--admin-text-muted)', fontFamily: 'monospace' }}>ID: {u.id}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem' }}>
                          <span>{u.email}</span>
                          <span style={{ display: 'block', color: 'var(--admin-text-muted)', fontSize: '0.75rem' }}>{u.phone}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Award size={14} style={{ color: 'var(--admin-accent)' }} />
                          <span style={{ fontSize: '0.82rem', fontWeight: '600' }}>Lvl {u.level} | {u.rank}</span>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: '700', color: '#EF5350' }}>{u.bloodType}</td>
                      
                      {/* Column based on tab */}
                      {activeTab === 'roles' ? (
                        <td>
                          <button 
                            onClick={() => handleToggleAdminRole(u)}
                            className={`btn ${u.role === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '3px 10px', fontSize: '0.72rem', height: '28px' }}
                          >
                            {u.role === 'admin' ? '🛡️ Admin' : 'Hiker'}
                          </button>
                        </td>
                      ) : (
                        <td>
                          <button 
                            onClick={() => handleToggleVerify(u.id)}
                            className={`btn ${u.isVerified ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ 
                              padding: '2px 8px', 
                              fontSize: '0.72rem', 
                              height: '28px',
                              backgroundColor: u.isVerified ? 'var(--admin-primary)' : 'transparent', 
                              color: u.isVerified ? '#FFFFFF' : 'var(--admin-text-muted)', 
                              border: u.isVerified ? 'none' : '1px solid var(--admin-border)' 
                            }}
                          >
                            {u.isVerified ? '✓ Verified' : 'Verify'}
                          </button>
                        </td>
                      )}

                      <td>
                        <span className={`admin-status-badge ${u.status === 'active' ? 'badge-active' : 'badge-suspended'}`}>
                          {u.status}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => setSelectedUser(u)}
                            className="btn btn-secondary btn-icon" 
                            title="View Hiker Profile Details"
                            style={{ width: '32px', height: '32px' }}
                          >
                            <Eye size={14} />
                          </button>
                          <button 
                            onClick={() => setEditingUser({ ...u })}
                            className="btn btn-secondary btn-icon" 
                            title="Edit User Profile Data"
                            style={{ width: '32px', height: '32px' }}
                          >
                            <Edit2 size={14} style={{ color: 'var(--admin-primary)' }} />
                          </button>
                          <button 
                            onClick={() => handleToggleSuspend(u.id)}
                            className="btn btn-secondary btn-icon" 
                            title={u.status === 'active' ? "Suspend User" : "Reactivate User"}
                            style={{ width: '32px', height: '32px' }}
                          >
                            <ShieldAlert size={14} style={{ color: u.status === 'active' ? '#EF5350' : 'var(--admin-primary)' }} />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.id)}
                            className="btn btn-secondary btn-icon" 
                            title="Delete User Account"
                            style={{ width: '32px', height: '32px' }}
                          >
                            <Trash2 size={14} style={{ color: '#EF5350' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER ACHIEVEMENTS & XP CONFIG TAB */}
      {activeTab === 'achievements' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '32px' }} className="admin-double-layout">
          
          {/* Explorer Badges list */}
          <div className="admin-card-table-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0, fontFamily: 'var(--font-display)' }}>Explorer Stamp Badges</h3>
              <button className="btn btn-primary" onClick={handleOpenAddBadge} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                <Plus size={14} /> New Badge
              </button>
            </div>
            
            <div className="admin-table-search-bar" style={{ width: '100%', maxWidth: 'none' }}>
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search badges by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Badge Icon & Name</th>
                    <th>Reward XP</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {badges.filter(b => 
                    b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    b.desc.toLowerCase().includes(searchQuery.toLowerCase())
                  ).length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--admin-text-muted)' }}>
                        No badges match search.
                      </td>
                    </tr>
                  ) : (
                    badges.filter(b => 
                      b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      b.desc.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map((badge) => (
                      <tr key={badge.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '1.8rem' }}>{badge.icon}</span>
                            <div>
                              <strong style={{ display: 'block', fontSize: '0.85rem' }}>{badge.name}</strong>
                              <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', display: 'block', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={badge.desc}>{badge.desc}</span>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontWeight: '750', color: 'var(--admin-accent)' }}>+{badge.xpValue} XP</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button 
                              onClick={() => handleOpenEditBadge(badge)}
                              className="btn btn-secondary btn-icon" 
                              title="Edit Badge Details"
                              style={{ width: '28px', height: '28px' }}
                            >
                              <Edit2 size={12} style={{ color: 'var(--admin-primary)' }} />
                            </button>
                            <button 
                              onClick={() => handleDeleteBadge(badge.id)}
                              className="btn btn-secondary btn-icon" 
                              title="Delete Badge"
                              style={{ width: '28px', height: '28px' }}
                            >
                              <Trash2 size={12} style={{ color: '#EF5350' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* XP Rules Configurator */}
          <div className="admin-card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={18} style={{ color: 'var(--admin-accent)' }} /> Configure XP Gain Rules
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--admin-text-muted)', marginBottom: '20px' }}>
              Adjust the multipliers that automatically compute Hiker Passport XP scores across the site.
            </p>

            <form onSubmit={handleSaveXpRules} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">XP Gained Per Kilometer Hiked</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={xpRules.xpPerKm}
                  onChange={(e) => setXpRules({ ...xpRules, xpPerKm: e.target.value })}
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="form-label">XP Gained Per Vertical Elevation Meter</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={xpRules.xpPerMeter}
                  onChange={(e) => setXpRules({ ...xpRules, xpPerMeter: e.target.value })}
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="form-label">XP Gained Per Hiker Forum Post Written</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={xpRules.xpPerPost}
                  onChange={(e) => setXpRules({ ...xpRules, xpPerPost: e.target.value })}
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="form-label">XP Gained Per Trek Journal Written</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={xpRules.xpPerJournal}
                  onChange={(e) => setXpRules({ ...xpRules, xpPerJournal: e.target.value })}
                  min="0"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ gap: '6px', alignSelf: 'flex-start', marginTop: '8px' }}>
                <Save size={16} /> Save XP Rules
              </button>
            </form>
          </div>

        </div>
      )}

      {/* USER DETAIL MODAL */}
      {selectedUser && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="admin-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--admin-primary-light)', color: 'var(--admin-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                  {selectedUser.name[0]}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedUser.name}</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>Hiker Passport ID: {selectedUser.id}</span>
                </div>
              </div>
              <button className="admin-modal-close-btn" onClick={() => setSelectedUser(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--admin-text-muted)' }}>Registered Email:</span>
                  <div style={{ fontWeight: '600', marginTop: '2px' }}>{selectedUser.email}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--admin-text-muted)' }}>Mobile Phone:</span>
                  <div style={{ fontWeight: '600', marginTop: '2px' }}>{selectedUser.phone}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--admin-text-muted)' }}>Wilderness Experience Level:</span>
                  <div style={{ fontWeight: '600', marginTop: '2px' }}>Level {selectedUser.level} [{selectedUser.rank}]</div>
                </div>
                <div>
                  <span style={{ color: 'var(--admin-text-muted)' }}>Emergency Blood Type:</span>
                  <div style={{ fontWeight: '700', color: '#EF5350', marginTop: '2px' }}>{selectedUser.bloodType}</div>
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(239, 83, 80, 0.03)', border: '1px solid rgba(239, 83, 80, 0.1)', padding: '12px', borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#D32F2F', fontSize: '0.82rem', fontWeight: '800', marginBottom: '6px' }}>
                  <AlertTriangle size={14} /> Critical Medical Notes
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--admin-text-main)', lineHeight: '1.4' }}>
                  {selectedUser.medicalNotes || "No medical allergies or notes registered."}
                </p>
              </div>

              <div>
                <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '8px' }}>Passport Stamps Conquered ({mockCompletedHikes.length})</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid var(--admin-border)', borderRadius: '10px', padding: '10px' }}>
                  {mockCompletedHikes.map((hike) => (
                    <div key={hike.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                      <span style={{ fontWeight: '600' }}>🏔️ {hike.trailName}</span>
                      <span style={{ color: 'var(--admin-text-muted)' }}>{hike.date} | +{hike.xp} XP</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedUser(null)}>Close Viewer</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT HIKER PROFILE FORM MODAL */}
      {editingUser && (
        <div className="admin-modal-backdrop" onClick={() => setEditingUser(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="admin-modal-header">
              <h3>Modify Hiker Account Details</h3>
              <button className="admin-modal-close-btn" onClick={() => setEditingUser(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              <div className="form-group">
                <label className="form-label">Hiker Display Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Connection</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Blood Profile</label>
                  <select 
                    className="form-control"
                    value={editingUser.bloodType}
                    onChange={(e) => setEditingUser({ ...editingUser, bloodType: e.target.value })}
                  >
                    <option value="A-Positive">A-Positive</option>
                    <option value="A-Negative">A-Negative</option>
                    <option value="B-Positive">B-Positive</option>
                    <option value="B-Negative">B-Negative</option>
                    <option value="AB-Positive">AB-Positive</option>
                    <option value="AB-Negative">AB-Negative</option>
                    <option value="O-Positive">O-Positive</option>
                    <option value="O-Negative">O-Negative</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Password Key</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={editingUser.password || 'password123'}
                    onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Hiker Rank / Level (XP Modifiers)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={editingUser.level}
                    onChange={(e) => setEditingUser({ ...editingUser, level: parseInt(e.target.value) || 1 })}
                    min="1"
                    required
                  />
                  <input 
                    type="text" 
                    className="form-control" 
                    value={editingUser.rank}
                    onChange={(e) => setEditingUser({ ...editingUser, rank: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Backcountry Trauma Medical Notes</label>
                <textarea 
                  className="form-control" 
                  rows="3"
                  value={editingUser.medicalNotes || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, medicalNotes: e.target.value })}
                  placeholder="Allergies, chronic conditions, regular prescriptions..."
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" onClick={() => setEditingUser(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Profile Data</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPLORER BADGE ADD/EDIT FORM MODAL */}
      {isBadgeModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsBadgeModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="admin-modal-header">
              <h3>{editingBadge ? 'Edit Achievement Award' : 'Define Hiker Stamp Award'}</h3>
              <button className="admin-modal-close-btn" onClick={() => setIsBadgeModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBadgeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Badge Award Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={badgeFormData.name}
                  onChange={(e) => setBadgeFormData({ ...badgeFormData, name: e.target.value })}
                  placeholder="e.g. Crest Mountaineer"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Badge Emoji Icon</label>
                  <select 
                    className="form-control"
                    value={badgeFormData.icon}
                    onChange={(e) => setBadgeFormData({ ...badgeFormData, icon: e.target.value })}
                  >
                    <option value="🏔️">🏔️ Peak Mountain</option>
                    <option value="🏆">🏆 Trophy Gold</option>
                    <option value="🌲">🌲 Forest Wilderness</option>
                    <option value="🥾">🥾 Hiking Boot</option>
                    <option value="⛺">⛺ Backcountry Tent</option>
                    <option value="🧭">🧭 Navigation Compass</option>
                    <option value="🥇">🥇 Medal First Place</option>
                    <option value="🩹">🩹 First Aid Cross</option>
                    <option value="🎒">🎒 Backpack Loadout</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Reward XP Score</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={badgeFormData.xpValue}
                    onChange={(e) => setBadgeFormData({ ...badgeFormData, xpValue: e.target.value })}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Achievement Description</label>
                <textarea 
                  className="form-control" 
                  rows="3"
                  value={badgeFormData.desc}
                  onChange={(e) => setBadgeFormData({ ...badgeFormData, desc: e.target.value })}
                  placeholder="e.g. Unlocked after completing five moderate difficulty hikes..."
                  required
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" onClick={() => setIsBadgeModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Publish Stamp</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
