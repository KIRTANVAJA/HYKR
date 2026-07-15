import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Trash2, Calendar, MessageSquare, Flag, Check, X, 
  ShieldAlert, RotateCcw, Edit2, BookOpen, Star, Users, AlertTriangle, ShieldCheck, Compass 
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import './Admin.css';

export default function AdminCommunity({ initialTab = 'posts' }) {
  const { 
    posts, deletePost, restorePost, updatePost, deleteComment,
    events, addEvent, updateEvent, deleteEvent, restoreEvent,
    buddyAdventurers: adventurers, setBuddyAdventurers,
    buddyTripRooms: tripRooms, setBuddyTripRooms,
    buddyChatMessages: chatMessages, setBuddyChatMessages,
    buddyReports: reports, setBuddyReports,
    buddyJoinRequests: joinRequests, setBuddyJoinRequests,
    removeTripRoom, featureTripRoom, verifyOrganizer,
    journals, updateJournal, deleteJournal, restoreJournal,
    trails, applyBulkAction
  } = useCMS();

  // Primary Tab State: 'posts', 'comments', 'reports', 'groups', 'journals', 'events'
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync tab with route prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Sync sub-states on tab change
  const [listTab, setListTab] = useState('active'); // active vs trash (used in posts, journals, events)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => {
    setListTab('active');
    setSelectedIds([]);
    setSearchQuery('');
    setBulkAction('');
  }, [activeTab]);

  // --- Sub-State: Comments ---
  const [commentSearch, setCommentSearch] = useState('');

  // --- Sub-State: Reports ---
  const [reportSubTab, setReportSubTab] = useState('forum'); // 'forum', 'buddy'

  // --- Sub-State: Trek Buddy Groups ---
  const [groupsSubTab, setGroupsSubTab] = useState('rooms_list'); // 'rooms_list', 'verifications', 'chat_moderation'
  const [selectedRoom, setSelectedRoom] = useState(null);

  // --- Sub-State: Journals ---
  const [journalFilterFeatured, setJournalFilterFeatured] = useState('all'); // all, featured
  const [viewingJournal, setViewingJournal] = useState(null);

  // --- Sub-State: Events ---
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventFormData, setEventFormData] = useState({
    title: '',
    trailId: '',
    date: '',
    organizer: '',
    maxParticipants: '',
    description: '',
    status: 'published'
  });

  // Default trailId in event form
  useEffect(() => {
    if (trails.length > 0 && !eventFormData.trailId) {
      setEventFormData(prev => ({ ...prev, trailId: trails[0].id }));
    }
  }, [trails, eventFormData.trailId]);


  // ================= ACTION HANDLERS =================

  // --- Forum Posts Moderation ---
  const handleDismissReport = (postId) => {
    updatePost(postId, { isReported: false, reportReason: "" });
    alert("Report dismissed for feed post.");
  };

  const handleDeletePost = (postId, hard = false) => {
    const confirmMsg = hard 
      ? "⚠️ PERMANENT DELETE: Remove this post permanently from the database?"
      : "Move this post to Trash? (Soft Delete)";
    if (window.confirm(confirmMsg)) {
      deletePost(postId, hard);
      setSelectedIds(prev => prev.filter(x => x !== postId));
    }
  };

  const handleRestorePost = (postId) => {
    restorePost(postId);
    alert("Post restored to community feed.");
  };

  // --- Comments Moderation ---
  const handleCommentDelete = (postId, commentId) => {
    if (window.confirm("Moderate and delete this comment?")) {
      deleteComment(postId, commentId);
      alert("Comment removed.");
    }
  };

  // Gather all comments
  const allComments = [];
  posts.forEach(p => {
    if (p.comments) {
      p.comments.forEach(c => {
        allComments.push({
          ...c,
          postId: p.id,
          postAuthor: p.author,
          postContent: p.content
        });
      });
    }
  });

  const filteredComments = allComments.filter(c => 
    c.author.toLowerCase().includes(commentSearch.toLowerCase()) ||
    c.content.toLowerCase().includes(commentSearch.toLowerCase()) ||
    c.postAuthor.toLowerCase().includes(commentSearch.toLowerCase())
  );

  // --- Trek Buddy Moderation ---
  const handleDeleteTripRoom = (id) => {
    if (window.confirm("Are you sure you want to delete this trip post? Doing so will delete the chat room workspace and all notes.")) {
      removeTripRoom(id);
      setBuddyChatMessages(prev => prev.filter(m => m.roomId !== id));
      setBuddyJoinRequests(prev => prev.filter(r => r.roomId !== id));
      if (selectedRoom && selectedRoom.id === id) {
        setSelectedRoom(null);
      }
      alert("Trip post deleted.");
    }
  };

  const handleToggleVerification = (id) => {
    verifyOrganizer(id);
    alert("Verification status toggled.");
  };

  const handleReportAction = (reportId, action) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    if (action === 'dismiss') {
      setBuddyReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'dismissed' } : r));
      alert(`Report dismissed against ${report.reportedUserName}.`);
    } else if (action === 'warn') {
      setBuddyReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'warned' } : r));
      alert(`⚠️ Warning notification dispatched to ${report.reportedUserName}.`);
    } else if (action === 'suspend') {
      setBuddyReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
      
      // Suspend adventurer profile in Trek Buddy
      setBuddyAdventurers(prev => prev.map(a => 
        a.id === report.reportedUserId 
          ? { ...a, bio: "[Profile suspended due to safety guidelines violation.]", verified: false, rating: 1.0 } 
          : a
      ));
      alert(`🚫 Hiker profile ${report.reportedUserName} suspended in database.`);
    }
  };

  const handleRemoveUserFromGroup = (roomId, userId) => {
    if (window.confirm("Are you sure you want to remove this member from the trip?")) {
      setBuddyTripRooms(prev => prev.map(room => {
        if (room.id === roomId) {
          return {
            ...room,
            members: room.members.filter(id => id !== userId)
          };
        }
        return room;
      }));
      
      if (selectedRoom && selectedRoom.id === roomId) {
        setSelectedRoom(prev => ({
          ...prev,
          members: prev.members.filter(id => id !== userId)
        }));
      }
      alert("Hiker removed from the trip room workspace.");
    }
  };

  const handleDeleteChatMessage = (msgId) => {
    if (window.confirm("Are you sure you want to moderate and delete this message?")) {
      setBuddyChatMessages(prev => prev.filter(m => m.id !== msgId));
    }
  };

  // --- Hiker Journals Moderation ---
  const handleDeleteJournal = (journalId, hard = false) => {
    const confirmMsg = hard 
      ? "⚠️ PERMANENT DELETE: Remove this journal permanently? This cannot be undone."
      : "Move this journal to the CMS Trash? (Soft Delete)";

    if (window.confirm(confirmMsg)) {
      deleteJournal(journalId, hard);
      setSelectedIds(prev => prev.filter(x => x !== journalId));
      if (viewingJournal && viewingJournal.id === journalId) {
        setViewingJournal(null);
      }
    }
  };

  const handleRestoreJournal = (journalId) => {
    restoreJournal(journalId);
    alert("Journal restored to active feed.");
  };

  const handleToggleJournalFeatured = (journalId, currentFeatured) => {
    updateJournal(journalId, { isFeatured: !currentFeatured });
  };

  const handleToggleJournalPublish = (journalId, currentStatus) => {
    updateJournal(journalId, { status: currentStatus === 'draft' ? 'published' : 'draft' });
  };

  // --- Events Moderation ---
  const handleOpenAddEvent = () => {
    setEditingEvent(null);
    setEventFormData({
      title: '',
      trailId: trails[0]?.id || '',
      date: '',
      organizer: '',
      maxParticipants: '15',
      description: '',
      status: 'published'
    });
    setIsEventModalOpen(true);
  };

  const handleOpenEditEvent = (ev) => {
    setEditingEvent(ev);
    setEventFormData({
      title: ev.title,
      trailId: ev.trailId,
      date: ev.date,
      organizer: ev.organizer,
      maxParticipants: ev.maxParticipants.toString(),
      description: ev.description,
      status: ev.status || 'published'
    });
    setIsEventModalOpen(true);
  };

  const handleDeleteEvent = (eventId, hard = false) => {
    const confirmMsg = hard 
      ? "⚠️ PERMANENT DELETE: Cancel and remove this event permanently?"
      : "Move this event to Trash? (Soft Delete)";
    if (window.confirm(confirmMsg)) {
      deleteEvent(eventId, hard);
      setSelectedIds(prev => prev.filter(x => x !== eventId));
    }
  };

  const handleRestoreEvent = (eventId) => {
    restoreEvent(eventId);
    alert("Event restored to public catalog.");
  };

  const handleEventFormSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: eventFormData.title,
      trailId: eventFormData.trailId,
      date: eventFormData.date,
      organizer: eventFormData.organizer,
      maxParticipants: parseInt(eventFormData.maxParticipants) || 10,
      description: eventFormData.description,
      status: eventFormData.status
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, payload);
      alert(`Event updated successfully!`);
    } else {
      addEvent(payload);
      alert(`Event scheduled successfully!`);
    }

    setIsEventModalOpen(false);
  };


  // ================= FILTERS & SELECTIONS =================

  const filteredPosts = posts.filter(p => {
    const matchDeleted = listTab === 'trash' ? p.isDeleted : !p.isDeleted;
    const matchSearch = p.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDeleted && matchSearch;
  });

  const reportedPosts = posts.filter(p => !p.isDeleted && p.isReported);

  const filteredJournals = journals.filter(j => {
    const matchDeleted = listTab === 'trash' ? j.isDeleted : !j.isDeleted;
    const matchesSearch = j.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          j.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          j.trailName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFeat = journalFilterFeatured === 'all' || (journalFilterFeatured === 'featured' && j.isFeatured);
    return matchDeleted && matchesSearch && matchesFeat;
  });

  const filteredEvents = events.filter(ev => {
    const matchDeleted = listTab === 'trash' ? ev.isDeleted : !ev.isDeleted;
    const trail = trails.find(t => t.id === ev.trailId);
    const trailName = trail ? trail.name : '';
    const matchSearch = ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        ev.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        trailName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDeleted && matchSearch;
  });

  // Bulk selectors
  const handleSelectAll = (e) => {
    const activeList = 
      activeTab === 'posts' ? filteredPosts : 
      activeTab === 'journals' ? filteredJournals : 
      activeTab === 'events' ? filteredEvents : [];

    if (e.target.checked) {
      setSelectedIds(activeList.map(x => x.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, checked) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(x => x !== id));
    }
  };

  const handleApplyBulkAction = () => {
    if (selectedIds.length === 0 || !bulkAction) return;

    if (window.confirm(`Apply bulk action "${bulkAction}" to ${selectedIds.length} items?`)) {
      const typeKey = activeTab === 'posts' ? 'posts' : (activeTab === 'journals' ? 'journals' : 'events');
      applyBulkAction(typeKey, selectedIds, bulkAction);
      setSelectedIds([]);
      setBulkAction('');
      alert("Bulk operation completed successfully!");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>
            Community Hub & Events Center
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Moderate forum feeds, hiker journals, comments, reported flags, group event slots, and Trek Buddy rooms.
          </p>
        </div>

        {activeTab === 'events' && (
          <button className="btn btn-primary" onClick={handleOpenAddEvent} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Plus size={16} />
            <span>Create Group Event</span>
          </button>
        )}
      </div>

      {/* Tabs Subnavigation */}
      <div className="admin-tabs-nav">
        <button 
          className={`admin-tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
        >
          <MessageSquare size={16} /> Posts ({posts.filter(p => !p.isDeleted).length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          <Compass size={16} /> Comments ({allComments.length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <Flag size={16} /> Reports ({reportedPosts.length + reports.filter(r => r.status === 'pending').length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          <Users size={16} /> Trek Buddy Groups
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'journals' ? 'active' : ''}`}
          onClick={() => setActiveTab('journals')}
        >
          <BookOpen size={16} /> Journals ({journals.filter(j => !j.isDeleted).length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          <Calendar size={16} /> Events ({events.filter(e => !e.isDeleted).length})
        </button>
      </div>

      {/* TAB 1: DISCUSSION POSTS */}
      {activeTab === 'posts' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row" style={{ flexWrap: 'wrap', gap: '15px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setListTab('active'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'active' ? 'var(--primary-green)' : 'transparent', color: listTab === 'active' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Active Feed ({posts.filter(p => !p.isDeleted).length})
              </button>
              <button 
                onClick={() => { setListTab('trash'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'trash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'trash' ? 'var(--danger-red)' : 'transparent', color: listTab === 'trash' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Soft Deleted ({posts.filter(p => p.isDeleted).length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexGrow: 1, justifyContent: 'flex-end', flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color)', padding: '4px 10px', borderRadius: '8px', backgroundColor: 'var(--bg-light)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{selectedIds.length} Selected:</span>
                  <select 
                    value={bulkAction} 
                    onChange={(e) => setBulkAction(e.target.value)} 
                    style={{ fontSize: '0.75rem', padding: '2px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                  >
                    <option value="">Choose Bulk Action</option>
                    {listTab === 'active' ? (
                      <option value="soft_delete">Soft Delete</option>
                    ) : (
                      <>
                        <option value="restore">Restore Items</option>
                        <option value="delete_permanent">Delete Permanently</option>
                      </>
                    )}
                  </select>
                  <button onClick={handleApplyBulkAction} className="btn btn-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                    Apply
                  </button>
                </div>
              )}

              <div className="admin-table-search-bar" style={{ maxWidth: '240px' }}>
                <Search size={18} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={filteredPosts.length > 0 && selectedIds.length === filteredPosts.length}
                    />
                  </th>
                  <th>Hiker Author</th>
                  <th>Date</th>
                  <th>Feed Post Copy</th>
                  <th>Likes / Comments</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No discussion posts found.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(post.id)}
                          onChange={(e) => handleSelectOne(post.id, e.target.checked)}
                        />
                      </td>
                      <td><strong>{post.author}</strong></td>
                      <td>{post.date}</td>
                      <td>
                        <div style={{ maxWidth: '400px', fontSize: '0.82rem', lineHeight: '1.4', color: 'var(--text-dark)' }}>
                          {post.content}
                        </div>
                      </td>
                      <td>♥ {post.likes} Likes | 💬 {post.comments?.length || 0} Comments</td>
                      <td>
                        {post.isReported ? (
                          <span className="admin-status-badge badge-suspended" style={{ fontSize: '0.65rem' }}>REPORTED</span>
                        ) : (
                          <span className="admin-status-badge badge-active" style={{ fontSize: '0.65rem' }}>CLEAN</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          {listTab === 'active' ? (
                            <>
                              {post.isReported && (
                                <button 
                                  onClick={() => handleDismissReport(post.id)}
                                  className="btn btn-secondary btn-icon" 
                                  title="Dismiss Flag"
                                  style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                                >
                                  <Check size={14} style={{ color: 'var(--primary-green)' }} />
                                </button>
                              )}
                              <button 
                                onClick={() => handleDeletePost(post.id, false)}
                                className="btn btn-secondary btn-icon" 
                                title="Move to Trash"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => handleRestorePost(post.id)}
                                className="btn btn-secondary btn-icon" 
                                title="Restore Post"
                                style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                              >
                                <RotateCcw size={14} style={{ color: 'var(--primary-green)' }} />
                              </button>
                              <button 
                                onClick={() => handleDeletePost(post.id, true)}
                                className="btn btn-secondary btn-icon" 
                                title="Delete Permanently"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          )}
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

      {/* TAB 2: COMMENTS */}
      {activeTab === 'comments' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row">
            <div className="admin-table-search-bar" style={{ maxWidth: '300px' }}>
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search comments, authors..."
                value={commentSearch}
                onChange={(e) => setCommentSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Comment Author</th>
                  <th>Date</th>
                  <th>Comment content</th>
                  <th>On Post (Author)</th>
                  <th>Original Post Content</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComments.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No comments logged.
                    </td>
                  </tr>
                ) : (
                  filteredComments.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.author}</strong></td>
                      <td>{c.date}</td>
                      <td>
                        <div style={{ maxWidth: '300px', fontSize: '0.8rem', color: 'var(--text-dark)', lineHeight: '1.4' }}>
                          {c.content}
                        </div>
                      </td>
                      <td>{c.postAuthor}</td>
                      <td>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '260px' }}>
                          {c.postContent}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => handleCommentDelete(c.postId, c.id)}
                          className="btn btn-secondary btn-icon" 
                          title="Delete Comment"
                          style={{ width: '30px', height: '30px' }}
                        >
                          <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REPORTS PANEL */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Sub-tab chooser */}
          <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <button 
              onClick={() => setReportSubTab('forum')}
              style={{ padding: '6px 12px', fontWeight: '700', border: 'none', background: 'none', color: reportSubTab === 'forum' ? 'var(--primary-green)' : 'var(--text-muted)', borderBottom: reportSubTab === 'forum' ? '2px solid var(--primary-green)' : '2px solid transparent', cursor: 'pointer', fontSize: '0.82rem' }}
            >
              Forum Flags ({reportedPosts.length})
            </button>
            <button 
              onClick={() => setReportSubTab('buddy')}
              style={{ padding: '6px 12px', fontWeight: '700', border: 'none', background: 'none', color: reportSubTab === 'buddy' ? 'var(--primary-green)' : 'var(--text-muted)', borderBottom: reportSubTab === 'buddy' ? '2px solid var(--primary-green)' : '2px solid transparent', cursor: 'pointer', fontSize: '0.82rem' }}
            >
              Trek Buddy Safety Flags ({reports.filter(r => r.status === 'pending').length})
            </button>
          </div>

          {reportSubTab === 'forum' ? (
            <div className="admin-card-table-wrapper">
              <h3 style={{ fontSize: '0.95rem', margin: '0 0 12px 0', fontWeight: '750' }}>Reported Forum Posts</h3>
              <div className="admin-responsive-table">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Author</th>
                      <th>Post Text</th>
                      <th>Reason Flagged</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportedPosts.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          No reported forum posts. System clean!
                        </td>
                      </tr>
                    ) : (
                      reportedPosts.map(post => (
                        <tr key={post.id} style={{ backgroundColor: '#FFF8F8' }}>
                          <td><strong>{post.author}</strong></td>
                          <td style={{ fontSize: '0.8rem', maxWidth: '300px' }}>{post.content}</td>
                          <td style={{ color: 'var(--danger-red)', fontSize: '0.8rem', fontWeight: '700' }}>
                            {post.reportReason || 'Spam / Abuse'}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                              <button 
                                onClick={() => handleDismissReport(post.id)}
                                className="btn btn-secondary btn-icon" 
                                title="Dismiss Report"
                                style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                              >
                                <Check size={14} style={{ color: 'var(--primary-green)' }} />
                              </button>
                              <button 
                                onClick={() => handleDeletePost(post.id, false)}
                                className="btn btn-secondary btn-icon" 
                                title="Soft Delete Post"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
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
          ) : (
            <div className="admin-card-table-wrapper">
              <h3 style={{ fontSize: '0.95rem', margin: '0 0 12px 0', fontWeight: '750' }}>Trek Buddy Safety Audits</h3>
              <div className="admin-responsive-table">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Flagged User</th>
                      <th>Reported By</th>
                      <th>Audit Reason Description</th>
                      <th>Flag Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Auditing Decisions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          No Trek Buddy safety reports logged.
                        </td>
                      </tr>
                    ) : (
                      reports.map(rep => (
                        <tr key={rep.id}>
                          <td style={{ fontWeight: '700' }}>⚠️ {rep.reportedUserName}</td>
                          <td>{rep.reportedBy}</td>
                          <td style={{ maxWidth: '280px', wordWrap: 'break-word', whiteSpace: 'normal', fontSize: '0.8rem' }}>{rep.reason}</td>
                          <td>{rep.date}</td>
                          <td>
                            <span className={`admin-status-badge ${rep.status === 'pending' ? 'badge-pending' : (rep.status === 'dismissed' ? 'badge-resolved' : 'badge-suspended')}`}>
                              {rep.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {rep.status === 'pending' ? (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                <button 
                                  className="btn btn-primary"
                                  style={{ padding: '4px 10px', fontSize: '0.72rem', backgroundColor: 'var(--primary-green)' }}
                                  onClick={() => handleReportAction(rep.id, 'dismiss')}
                                >
                                  Dismiss
                                </button>
                                <button 
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 10px', fontSize: '0.72rem', borderColor: 'var(--warning-orange)', color: 'var(--warning-orange)' }}
                                  onClick={() => handleReportAction(rep.id, 'warn')}
                                >
                                  Warn
                                </button>
                                <button 
                                  className="btn btn-danger"
                                  style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                                  onClick={() => handleReportAction(rep.id, 'suspend')}
                                >
                                  Suspend
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Logged</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 4: TREK BUDDY GROUPS */}
      {activeTab === 'groups' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Subnavigation inner bar */}
          <div className="admin-tabs-nav" style={{ backgroundColor: 'transparent', padding: 0, border: 'none' }}>
            <button 
              className={`admin-tab-btn ${groupsSubTab === 'rooms_list' ? 'active' : ''}`}
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
              onClick={() => setGroupsSubTab('rooms_list')}
            >
              <Compass size={14} /> Moderate Trip Posts ({tripRooms.length})
            </button>
            <button 
              className={`admin-tab-btn ${groupsSubTab === 'verifications' ? 'active' : ''}`}
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
              onClick={() => setGroupsSubTab('verifications')}
            >
              <ShieldCheck size={14} /> Identity Verification ({adventurers.length})
            </button>
            <button 
              className={`admin-tab-btn ${groupsSubTab === 'chat_moderation' ? 'active' : ''}`}
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
              onClick={() => setGroupsSubTab('chat_moderation')}
            >
              <Users size={14} /> Trip Rooms Moderation
            </button>
          </div>

          {groupsSubTab === 'rooms_list' && (
            <div className="admin-card-table-wrapper">
              <h3 style={{ fontSize: '0.95rem', margin: '0 0 12px 0', fontWeight: '750' }}>Active Trek Buddy Trip Posts</h3>
              <div className="admin-responsive-table">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Trek Name</th>
                      <th>Destination</th>
                      <th>Date</th>
                      <th>Duration</th>
                      <th>Budget</th>
                      <th>Members Filled</th>
                      <th>Organizer Owner</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tripRooms.map((room) => (
                      <tr key={room.id}>
                        <td style={{ fontWeight: '700' }}>{room.trekName}</td>
                        <td>{room.destination}</td>
                        <td>{room.date}</td>
                        <td>{room.duration}</td>
                        <td>{room.budget}</td>
                        <td>{room.members.length} / {room.groupSize} filled</td>
                        <td>{room.ownerName}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className="btn btn-danger"
                            style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.72rem' }}
                            onClick={() => handleDeleteTripRoom(room.id)}
                          >
                            <Trash2 size={12} style={{ display: 'inline', marginRight: '4px' }} /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {groupsSubTab === 'verifications' && (
            <div className="admin-card-table-wrapper">
              <h3 style={{ fontSize: '0.95rem', margin: '0 0 12px 0', fontWeight: '750' }}>Adventurer Verification Panel</h3>
              <div className="admin-responsive-table">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Adventurer Name</th>
                      <th>Experience Profile</th>
                      <th>Trek Rating</th>
                      <th>Trek History Count</th>
                      <th>Verification Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adventurers.map((adv) => (
                      <tr key={adv.id}>
                        <td style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img src={adv.avatar} alt={adv.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                          <span>{adv.name}</span>
                        </td>
                        <td>Level {adv.level} | {adv.experienceLevel} | {adv.fitnessLevel}</td>
                        <td>★ {adv.rating.toFixed(1)}</td>
                        <td>{adv.trekHistory?.length || 0} hikes</td>
                        <td>
                          <span className={`admin-status-badge ${adv.verified ? 'badge-resolved' : 'badge-pending'}`}>
                            {adv.verified ? 'Verified ID' : 'Pending Verification'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className={`btn ${adv.verified ? 'btn-secondary' : 'btn-primary'}`}
                            style={{ padding: '4px 10px', fontSize: '0.72rem', borderRadius: '6px' }}
                            onClick={() => handleToggleVerification(adv.id)}
                          >
                            {adv.verified ? 'Revoke Verified Badge' : 'Approve Passport Verification'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {groupsSubTab === 'chat_moderation' && (
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px' }}>
              <div className="admin-card-table-wrapper" style={{ padding: '12px' }}>
                <h4 style={{ fontSize: '0.82rem', marginBottom: '8px' }}>Active Expedition Groups</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {tripRooms.map((room) => (
                    <div 
                      key={room.id}
                      onClick={() => setSelectedRoom(room)}
                      style={{ padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--border-color)', fontSize: '0.8rem', backgroundColor: selectedRoom?.id === room.id ? 'var(--light-green)' : 'var(--bg-light)', color: selectedRoom?.id === room.id ? 'var(--primary-green)' : 'inherit', fontWeight: selectedRoom?.id === room.id ? '750' : 'normal' }}
                    >
                      {room.trekName}
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card-table-wrapper">
                {!selectedRoom ? (
                  <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', marginTop: '24px' }}>
                    Select an active expedition group to moderate chat logs and members roster.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                      <h3 style={{ fontSize: '1.05rem', margin: 0 }}>Room Workspace: {selectedRoom.trekName}</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📍 {selectedRoom.destination} | Host: {selectedRoom.ownerName}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '20px' }}>
                      <div>
                        <strong style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Chat Messages Audit Log:</strong>
                        <div style={{ height: '240px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', backgroundColor: 'var(--bg-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {chatMessages.filter(m => m.roomId === selectedRoom.id).length === 0 ? (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No messages logged.</span>
                          ) : (
                            chatMessages
                              .filter(m => m.roomId === selectedRoom.id)
                              .map(msg => (
                                <div key={msg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(0,0,0,0.03)', paddingBottom: '4px', fontSize: '0.78rem' }}>
                                  <div style={{ minWidth: 0 }}>
                                    <strong style={{ color: 'var(--primary-green)' }}>{msg.userName}:</strong>
                                    <span style={{ marginLeft: '6px', color: 'var(--text-dark)' }}>{msg.text}</span>
                                  </div>
                                  <button 
                                    onClick={() => handleDeleteChatMessage(msg.id)}
                                    style={{ background: 'none', border: 'none', color: 'var(--danger-red)', cursor: 'pointer' }}
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              ))
                          )}
                        </div>
                      </div>

                      <div>
                        <strong style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Expedition Members:</strong>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {selectedRoom.members.map(mId => {
                            const mObj = adventurers.find(a => a.id === mId);
                            if (!mObj) return null;
                            const isOwner = selectedRoom.ownerId === mId;
                            return (
                              <div key={mId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '0.72rem', backgroundColor: 'var(--white)' }}>
                                <span>{mObj.name} {isOwner && '(Host)'}</span>
                                {!isOwner && (
                                  <button 
                                    className="btn btn-danger"
                                    style={{ padding: '2px 4px', fontSize: '0.62rem', borderRadius: '4px' }}
                                    onClick={() => handleRemoveUserFromGroup(selectedRoom.id, mId)}
                                  >
                                    Kick
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 5: HIKER JOURNALS */}
      {activeTab === 'journals' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row" style={{ flexWrap: 'wrap', gap: '15px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setListTab('active'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'active' ? 'var(--primary-green)' : 'transparent', color: listTab === 'active' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Active Journals ({journals.filter(j => !j.isDeleted).length})
              </button>
              <button 
                onClick={() => { setListTab('trash'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'trash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'trash' ? 'var(--danger-red)' : 'transparent', color: listTab === 'trash' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Trash Console ({journals.filter(j => j.isDeleted).length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexGrow: 1, justifyContent: 'flex-end', flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color)', padding: '4px 10px', borderRadius: '8px', backgroundColor: 'var(--bg-light)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{selectedIds.length} Selected:</span>
                  <select 
                    value={bulkAction} 
                    onChange={(e) => setBulkAction(e.target.value)} 
                    style={{ fontSize: '0.75rem', padding: '2px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                  >
                    <option value="">Choose Bulk Action</option>
                    {listTab === 'active' ? (
                      <>
                        <option value="publish">Set to Published</option>
                        <option value="draft">Set to Draft</option>
                        <option value="feature">Feature Items</option>
                        <option value="unfeature">Unfeature Items</option>
                        <option value="soft_delete">Soft Delete</option>
                      </>
                    ) : (
                      <>
                        <option value="restore">Restore Items</option>
                        <option value="delete_permanent">Delete Permanently</option>
                      </>
                    )}
                  </select>
                  <button onClick={handleApplyBulkAction} className="btn btn-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                    Apply
                  </button>
                </div>
              )}

              <div className="admin-table-search-bar" style={{ maxWidth: '200px' }}>
                <Search size={18} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search journals..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {listTab === 'active' && (
                <select 
                  className="form-control"
                  style={{ width: '150px', height: '38px', padding: '0 var(--space-sm)' }}
                  value={journalFilterFeatured}
                  onChange={(e) => setJournalFilterFeatured(e.target.value)}
                >
                  <option value="all">All Journals</option>
                  <option value="featured">Featured Spotlight</option>
                </select>
              )}
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={filteredJournals.length > 0 && selectedIds.length === filteredJournals.length}
                    />
                  </th>
                  <th>Journal Details</th>
                  <th>Author</th>
                  <th>Mapped Route</th>
                  <th>Difficulty Rating</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJournals.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No hiker journals found.
                    </td>
                  </tr>
                ) : (
                  filteredJournals.map((j) => (
                    <tr key={j.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(j.id)}
                          onChange={(e) => handleSelectOne(j.id, e.target.checked)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <BookOpen size={16} style={{ color: 'var(--primary-green)', flexShrink: 0 }} />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.85rem' }}>{j.title}</strong>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Conquered: {j.date}</span>
                          </div>
                        </div>
                      </td>
                      <td><strong>{j.author}</strong></td>
                      <td>{j.trailName}</td>
                      <td>
                        <span className="badge badge-moderate" style={{ fontSize: '0.65rem' }}>
                          {j.difficulty}
                        </span>
                      </td>
                      <td>
                        <span className={`admin-status-badge ${j.status !== 'draft' ? 'badge-active' : 'badge-suspended'}`}>
                          {j.status || 'published'}
                        </span>
                      </td>
                      <td>
                        <button 
                          onClick={() => handleToggleJournalFeatured(j.id, j.isFeatured)}
                          style={{ background: 'none', border: 'none', color: j.isFeatured ? 'var(--accent-gold)' : 'var(--text-muted)', cursor: 'pointer' }}
                          title={j.isFeatured ? "Featured" : "Click to feature"}
                        >
                          <Star size={18} fill={j.isFeatured ? "var(--accent-gold)" : "none"} />
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => setViewingJournal(j)}
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            View Content
                          </button>
                          
                          {listTab === 'active' ? (
                            <>
                              <button 
                                onClick={() => handleToggleJournalPublish(j.id, j.status)}
                                className="btn btn-secondary"
                                style={{ padding: '4px 8px', fontSize: '0.72rem', color: 'var(--primary-green)' }}
                              >
                                {j.status === 'draft' ? 'Publish' : 'Draft'}
                              </button>
                              <button 
                                onClick={() => handleDeleteJournal(j.id, false)}
                                className="btn btn-secondary btn-icon" 
                                title="Soft Delete"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={12} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => handleRestoreJournal(j.id)}
                                className="btn btn-secondary btn-icon" 
                                title="Restore Journal"
                                style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                              >
                                <RotateCcw size={12} style={{ color: 'var(--primary-green)' }} />
                              </button>
                              <button 
                                onClick={() => handleDeleteJournal(j.id, true)}
                                className="btn btn-secondary btn-icon" 
                                title="Delete Permanently"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={12} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          )}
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

      {/* TAB 6: GROUP EVENTS */}
      {activeTab === 'events' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row" style={{ flexWrap: 'wrap', gap: '15px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setListTab('active'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'active' ? 'var(--primary-green)' : 'transparent', color: listTab === 'active' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Active Events ({events.filter(e => !e.isDeleted).length})
              </button>
              <button 
                onClick={() => { setListTab('trash'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'trash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'trash' ? 'var(--danger-red)' : 'transparent', color: listTab === 'trash' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Trash Console ({events.filter(e => e.isDeleted).length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexGrow: 1, justifyContent: 'flex-end', flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color)', padding: '4px 10px', borderRadius: '8px', backgroundColor: 'var(--bg-light)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{selectedIds.length} Selected:</span>
                  <select 
                    value={bulkAction} 
                    onChange={(e) => setBulkAction(e.target.value)} 
                    style={{ fontSize: '0.75rem', padding: '2px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                  >
                    <option value="">Choose Bulk Action</option>
                    {listTab === 'active' ? (
                      <>
                        <option value="publish">Set to Published</option>
                        <option value="draft">Set to Draft</option>
                        <option value="soft_delete">Soft Delete</option>
                      </>
                    ) : (
                      <>
                        <option value="restore">Restore Items</option>
                        <option value="delete_permanent">Delete Permanently</option>
                      </>
                    )}
                  </select>
                  <button onClick={handleApplyBulkAction} className="btn btn-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                    Apply
                  </button>
                </div>
              )}

              <div className="admin-table-search-bar" style={{ maxWidth: '200px' }}>
                <Search size={18} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={filteredEvents.length > 0 && selectedIds.length === filteredEvents.length}
                    />
                  </th>
                  <th>Event Title</th>
                  <th>Mapped Trail</th>
                  <th>Departure Date</th>
                  <th>Trek Organizer</th>
                  <th>Participants Count</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No group trek events scheduled.
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((ev) => {
                    const trail = trails.find(t => t.id === ev.trailId);
                    return (
                      <tr key={ev.id}>
                        <td>
                          <input 
                            type="checkbox" 
                            checked={selectedIds.includes(ev.id)}
                            onChange={(e) => handleSelectOne(ev.id, e.target.checked)}
                          />
                        </td>
                        <td><strong>{ev.title}</strong></td>
                        <td>{trail ? trail.name : 'Unknown Trail'}</td>
                        <td>{ev.date}</td>
                        <td>{ev.organizer}</td>
                        <td>
                          <span style={{ fontWeight: '700', color: 'var(--primary-green)' }}>
                            {ev.registeredParticipants || 0}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}> / {ev.maxParticipants} slots</span>
                        </td>
                        <td>
                          <span className={`admin-status-badge ${ev.status === 'published' ? 'badge-active' : 'badge-suspended'}`}>
                            {ev.status || 'published'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            {listTab === 'active' ? (
                              <>
                                <button 
                                  onClick={() => handleOpenEditEvent(ev)}
                                  className="btn btn-secondary btn-icon" 
                                  title="Edit Event"
                                  style={{ width: '30px', height: '30px' }}
                                >
                                  <Edit2 size={14} style={{ color: 'var(--primary-green)' }} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteEvent(ev.id, false)}
                                  className="btn btn-secondary btn-icon" 
                                  title="Move to Trash"
                                  style={{ width: '30px', height: '30px' }}
                                >
                                  <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button 
                                  onClick={() => handleRestoreEvent(ev.id)}
                                  className="btn btn-secondary btn-icon" 
                                  title="Restore Event"
                                  style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                                >
                                  <RotateCcw size={14} style={{ color: 'var(--primary-green)' }} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteEvent(ev.id, true)}
                                  className="btn btn-secondary btn-icon" 
                                  title="Delete Permanently"
                                  style={{ width: '30px', height: '30px' }}
                                >
                                  <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* 1. JOURNAL READER MODAL */}
      {viewingJournal && (
        <div className="admin-modal-backdrop" onClick={() => setViewingJournal(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="admin-modal-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={20} style={{ color: 'var(--primary-green)' }} />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{viewingJournal.title}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Written by: <strong>{viewingJournal.author}</strong> | Trail: {viewingJournal.trailName}</span>
                </div>
              </div>
              <button className="admin-modal-close-btn" onClick={() => setViewingJournal(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {viewingJournal.image && (
                <div style={{ width: '100%', maxHeight: '220px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <img src={viewingJournal.image} alt={viewingJournal.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: '14px', fontSize: '0.8rem', color: 'var(--text-muted)', borderBottom: '1px dashed var(--border-color)', paddingBottom: '10px' }}>
                <span>📅 Date: {viewingJournal.date}</span>
                <span>⏱️ Duration: {viewingJournal.duration}</span>
                <span>⛰️ Gain: +{viewingJournal.elevationGain}m</span>
                <span>💪 Effort: {viewingJournal.difficulty}</span>
              </div>

              <div style={{ fontSize: '0.88rem', color: 'var(--text-dark)', lineHeight: '1.6', maxHeight: '180px', overflowY: 'auto', paddingRight: '8px' }}>
                {viewingJournal.content}
              </div>
            </div>

            <div className="admin-modal-footer" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                onClick={() => handleToggleJournalFeatured(viewingJournal.id, viewingJournal.isFeatured)}
                className={`btn ${viewingJournal.isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.78rem', backgroundColor: viewingJournal.isFeatured ? 'var(--accent-gold)' : 'transparent', color: viewingJournal.isFeatured ? 'var(--white)' : 'var(--text-muted)', border: viewingJournal.isFeatured ? 'none' : '1px solid var(--border-color)' }}
              >
                {viewingJournal.isFeatured ? '★ Featured Spotlight' : '☆ Feature in Highlights'}
              </button>
              <button className="btn btn-primary" onClick={() => setViewingJournal(null)}>Close Reader</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. EVENT SCHEDULER MODAL */}
      {isEventModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsEventModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="admin-modal-header">
              <h3>{editingEvent ? "Modify Group Event Details" : "Schedule New Group Expedition"}</h3>
              <button className="admin-modal-close-btn" onClick={() => setIsEventModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEventFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Event Expedition Title</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={eventFormData.title}
                  onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })}
                  placeholder="e.g. Sunset Peak Photography Climb"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Map to Curated Trail</label>
                  <select 
                    className="form-control"
                    value={eventFormData.trailId}
                    onChange={(e) => setEventFormData({ ...eventFormData, trailId: e.target.value })}
                    required
                  >
                    {trails.filter(t => !t.isDeleted).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Scheduled Date</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={eventFormData.date}
                    onChange={(e) => setEventFormData({ ...eventFormData, date: e.target.value })}
                    placeholder="e.g. June 14, 2026"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Event Organizer (Author)</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={eventFormData.organizer}
                    onChange={(e) => setEventFormData({ ...eventFormData, organizer: e.target.value })}
                    placeholder="e.g. Elena Rostova"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Max Participants Slots</label>
                  <input 
                    type="number" 
                    className="form-control"
                    value={eventFormData.maxParticipants}
                    onChange={(e) => setEventFormData({ ...eventFormData, maxParticipants: e.target.value })}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Publishing Status</label>
                <select 
                  className="form-control"
                  value={eventFormData.status}
                  onChange={(e) => setEventFormData({ ...eventFormData, status: e.target.value })}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft (CMS Only)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description & Required Gear Notes</label>
                <textarea 
                  className="form-control"
                  rows="4"
                  value={eventFormData.description}
                  onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                  placeholder="Strenuous climb checklist, meeting base camp coordinates, water requirements..."
                  required
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" onClick={() => setIsEventModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Event Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
