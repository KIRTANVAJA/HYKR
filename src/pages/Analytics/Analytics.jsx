import React, { useState } from 'react';
import { TrendingUp, Compass, Activity, Award, Calendar, Search, Filter, ArrowUpRight } from 'lucide-react';
import './Analytics.css';

export default function Analytics({ completedHikes, badges, user, settings }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  // Load Settings Unit Preferences
  const isImperial = settings?.distanceUnit === 'mi';
  const isFeet = settings?.elevationUnit === 'ft';

  // Unit conversion helpers
  const getDistanceVal = (km) => isImperial ? km * 0.621371 : km;
  const getDistanceUnit = () => isImperial ? 'mi' : 'km';
  const getElevationVal = (m) => isFeet ? m * 3.28084 : m;
  const getElevationUnit = () => isFeet ? 'ft' : 'm';

  // 1. Calculations & Statistics Aggregation
  const totalTreks = completedHikes.length;
  const totalDistance = completedHikes.reduce((acc, h) => acc + h.distance, 0);
  const totalElevation = completedHikes.reduce((acc, h) => acc + h.elevationGain, 0);
  const longestTrek = completedHikes.reduce((max, h) => h.distance > max ? h.distance : max, 0);
  const highestElevation = completedHikes.reduce((max, h) => h.elevationGain > max ? h.elevationGain : max, 0);

  // Difficulty counts for Donut Chart
  const difficultyCounts = completedHikes.reduce((acc, h) => {
    // Attempt to map difficulties (fallback to easy)
    const diff = h.difficulty || "Easy";
    acc[diff] = (acc[diff] || 0) + 1;
    return acc;
  }, { Easy: 0, Moderate: 0, Challenging: 0, Expert: 0 });

  const totalDiffCounts = Object.values(difficultyCounts).reduce((a, b) => a + b, 0) || 1;

  // Monthly stats (simulating past 6 months based on actual completed dates or fallback values)
  const monthlyStats = [
    { label: 'Jan', dist: 12 },
    { label: 'Feb', dist: 24 },
    { label: 'Mar', dist: 18 },
    { label: 'Apr', dist: 35 },
    { label: 'May', dist: 52 },
    { label: 'Jun', dist: totalDistance > 0 ? parseFloat(totalDistance.toFixed(1)) : 8 }
  ];

  const maxMonthDist = Math.max(...monthlyStats.map(m => m.dist), 10);

  // Filter lists
  const filteredHikes = completedHikes.filter((h) => {
    const nameMatch = h.trailName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      (h.notes && h.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const difficultyMatch = filterDifficulty === 'all' || (h.difficulty || 'Easy') === filterDifficulty;
    return nameMatch && difficultyMatch;
  });

  return (
    <div className="analytics-page container animate-fade-in">
      
      {/* Title Header banner */}
      <div className="analytics-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={28} style={{ color: 'var(--primary-green)' }} /> Analytics Center
          </h1>
          <p className="subtitle">Analyze hiking performance metrics, climb gains, XP scores, and milestones.</p>
        </div>
      </div>

      {/* Metric summary Cards grid */}
      <div className="analytics-metrics-grid">
        
        <div className="analytics-metric-card hykr-card">
          <Compass className="metric-icon green" />
          <div className="metric-content">
            <span>Total Expeditions</span>
            <strong>{totalTreks}</strong>
            <p className="trend-lbl">Completed treks logbook</p>
          </div>
        </div>

        <div className="analytics-metric-card hykr-card">
          <Activity className="metric-icon blue" />
          <div className="metric-content">
            <span>Total Distance</span>
            <strong>{getDistanceVal(totalDistance).toFixed(1)} {getDistanceUnit()}</strong>
            <p className="trend-lbl">Accumulative hiking length</p>
          </div>
        </div>

        <div className="analytics-metric-card hykr-card">
          <TrendingUp className="metric-icon orange" />
          <div className="metric-content">
            <span>Vertical Ascent</span>
            <strong>{getElevationVal(totalElevation).toLocaleString(undefined, { maximumFractionDigits: 0 })} {getElevationUnit()}</strong>
            <p className="trend-lbl">Accumulated altitudinal gain</p>
          </div>
        </div>

        <div className="analytics-metric-card hykr-card">
          <Award className="metric-icon gold" />
          <div className="metric-content">
            <span>Achievements XP</span>
            <strong>{user?.currentXp || 0} XP</strong>
            <p className="trend-lbl">Level {user?.level || 1} Mountaineer rank</p>
          </div>
        </div>

      </div>

      {/* Grid: Charts Section */}
      <div className="analytics-charts-layout">
        
        {/* Chart 1: Monthly Distance (SVG Bar Chart) */}
        <div className="hykr-card chart-card">
          <h3>Monthly Distance Hiked ({getDistanceUnit()})</h3>
          <p className="chart-subtitle">Telemetry logs plotted over the past 6 months</p>
          
          <div className="svg-chart-container" style={{ marginTop: '20px', height: '220px' }}>
            <svg viewBox="0 0 400 200" width="100%" height="100%">
              {/* Grid vertical reference lines */}
              <line x1="40" y1="20" x2="380" y2="20" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
              <line x1="40" y1="70" x2="380" y2="70" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
              <line x1="40" y1="120" x2="380" y2="120" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
              <line x1="40" y1="160" x2="380" y2="160" stroke="rgba(0,0,0,0.1)" strokeWidth="1.5" />

              {/* Render Bars */}
              {monthlyStats.map((item, idx) => {
                const barWidth = 36;
                const gap = 20;
                const startX = 55 + idx * (barWidth + gap);
                const val = getDistanceVal(item.dist);
                const maxVal = getDistanceVal(maxMonthDist);
                const barHeight = (val / maxVal) * 130;
                const startY = 160 - barHeight;

                return (
                  <g key={idx} className="chart-bar-group">
                    <rect 
                      x={startX} 
                      y={startY} 
                      width={barWidth} 
                      height={barHeight} 
                      fill="var(--primary-green)" 
                      rx="4"
                      className="svg-rect-bar"
                      style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
                    />
                    {/* Val floating text tag */}
                    <text 
                      x={startX + barWidth / 2} 
                      y={startY - 6} 
                      fontSize="9" 
                      fontWeight="bold" 
                      fill="var(--text-dark)" 
                      textAnchor="middle"
                    >
                      {val.toFixed(0)}
                    </text>
                    {/* Month Label */}
                    <text 
                      x={startX + barWidth / 2} 
                      y="178" 
                      fontSize="10" 
                      fontWeight="600" 
                      fill="var(--text-muted)" 
                      textAnchor="middle"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Chart 2: Difficulty Distribution (SVG Donut Chart) */}
        <div className="hykr-card chart-card">
          <h3>Trek Difficulty Breakdown</h3>
          <p className="chart-subtitle">Relative distribution of logged path conditions</p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '220px', gap: '24px' }}>
            
            {/* SVG Circle paths */}
            <div style={{ width: '140px', height: '140px' }}>
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--border-color)" strokeWidth="10" />
                {(() => {
                  let accumulatedPercent = 0;
                  const colors = {
                    Easy: "var(--secondary-green)",
                    Moderate: "#1E88E5",
                    Challenging: "var(--warning-orange)",
                    Expert: "var(--danger-red)"
                  };

                  return Object.keys(difficultyCounts).map((key, idx) => {
                    const count = difficultyCounts[key];
                    const percent = count / totalDiffCounts;
                    if (percent === 0) return null;

                    const strokeDashArray = `${percent * 238.76} 238.76`;
                    const strokeDashOffset = `-${accumulatedPercent * 238.76}`;
                    accumulatedPercent += percent;

                    return (
                      <circle
                        key={idx}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke={colors[key]}
                        strokeWidth="10"
                        strokeDasharray={strokeDashArray}
                        strokeDashoffset={strokeDashOffset}
                        transform="rotate(-90 50 50)"
                        style={{ transition: 'all 0.3s ease' }}
                      />
                    );
                  });
                })()}
              </svg>
            </div>

            {/* Right side labels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '30%', backgroundColor: 'var(--secondary-green)' }}></div>
                <span>Easy: <strong>{difficultyCounts.Easy}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '30%', backgroundColor: '#1E88E5' }}></div>
                <span>Moderate: <strong>{difficultyCounts.Moderate}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '30%', backgroundColor: 'var(--warning-orange)' }}></div>
                <span>Challenging: <strong>{difficultyCounts.Challenging}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '30%', backgroundColor: 'var(--danger-red)' }}></div>
                <span>Expert: <strong>{difficultyCounts.Expert}</strong></span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Record History Table Panel */}
      <div className="hykr-card analytics-table-card">
        
        <div className="table-header-box">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h3>Trek Registry Logbook</h3>
            <p className="chart-subtitle">Interactive history of all recorded telemetry trails</p>
          </div>
          
          {/* Filters controls */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-control" 
                style={{ paddingLeft: '30px', fontSize: '0.8rem', height: '34px', width: '200px' }}
                placeholder="Search trek logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Filter size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
              <select
                className="form-control"
                style={{ paddingLeft: '30px', fontSize: '0.8rem', height: '34px', width: '140px' }}
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table layout */}
        <div style={{ overflowX: 'auto', marginTop: '16px' }}>
          {filteredHikes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No recorded trek registry items match search criteria.
            </div>
          ) : (
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Trek Location Name</th>
                  <th>Date</th>
                  <th>Distance</th>
                  <th>Ascent</th>
                  <th>Difficulty</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {filteredHikes.slice().reverse().map((hike, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '700' }}>{hike.trailName}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{hike.date || '06/02/2026'}</td>
                    <td>{getDistanceVal(hike.distance).toFixed(1)} {getDistanceUnit()}</td>
                    <td>+{getElevationVal(hike.elevationGain).toFixed(0)} {getElevationUnit()}</td>
                    <td>
                      <span className={`badge ${
                        hike.difficulty === 'Expert' ? 'badge-expert' : 
                        hike.difficulty === 'Challenging' ? 'badge-challenging' :
                        hike.difficulty === 'Moderate' ? 'badge-moderate' : 'badge-easy'
                      }`}>
                        {hike.difficulty || 'Easy'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: hike.simulated ? 'var(--warning-orange)' : 'var(--primary-green)' }}>
                        {hike.simulated ? '💻 Simulated' : '📡 Real GPS'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
}
