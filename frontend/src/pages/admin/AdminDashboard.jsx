import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  FaUsers,
  FaFutbol,
  FaRupeeSign,
  FaChartBar,
  FaClock,
  FaCheck,
  FaTimes,
  FaEye,
  FaCog,
  FaFileAlt
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../config/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AdminReports from '../../components/admin/AdminReports';
import AdminSettings from '../../components/admin/AdminSettings';

// Use the standard API client which attaches the Firebase ID token via interceptor
const adminAPI = api;

// Admin Dashboard Overview Component
const DashboardOverview = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMatches: 0,
    activeMatches: 0,
    totalRevenue: 0,
    pendingPayments: 0
  });
  const [recentMatches, setRecentMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch matches data with error handling
      try {
        const matchesResponse = await api.get('/matches', { params: { status: 'all', includePast: 'true', limit: 100 } });
        if (matchesResponse.data.success) {
          const matches = matchesResponse.data.data.matches;
          setRecentMatches(matches.slice(0, 5));
          
          setStats(prev => ({
            ...prev,
            totalMatches: matches.length,
            activeMatches: matches.filter(m => m.status === 'open').length,
            totalRevenue: matches.reduce((sum, m) => sum + (m.totalCost || 0), 0)
          }));
        }
      } catch (matchError) {
        console.error('Error fetching matches:', matchError);
        setRecentMatches([]);
      }
      
      // Fetch real user data from admin users endpoint with error handling
      try {
        const usersResponse = await adminAPI.get('/admin/users');
        if (usersResponse.data.success) {
          const users = usersResponse.data.data.users;
          setStats(prev => ({
            ...prev,
            totalUsers: users.length,
            pendingPayments: 0 // Calculate from real payment data if needed
          }));
        }
      } catch (userError) {
        console.error('Error fetching users:', userError);
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Some dashboard data may not be available');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          className="glass p-6 rounded-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Users</p>
              <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
            </div>
            <FaUsers className="text-grass-400 text-3xl" />
          </div>
        </motion.div>

        <motion.div
          className="glass p-6 rounded-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Matches</p>
              <p className="text-2xl font-bold text-white">{stats.totalMatches}</p>
            </div>
            <FaFutbol className="text-grass-400 text-3xl" />
          </div>
        </motion.div>

        <motion.div
          className="glass p-6 rounded-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Active Matches</p>
              <p className="text-2xl font-bold text-white">{stats.activeMatches}</p>
            </div>
            <FaClock className="text-yellow-400 text-3xl" />
          </div>
        </motion.div>

        <motion.div
          className="glass p-6 rounded-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">₹{stats.totalRevenue}</p>
            </div>
            <FaRupeeSign className="text-green-400 text-3xl" />
          </div>
        </motion.div>
      </div>

      {/* Recent Matches */}
      <motion.div
        className="glass p-6 rounded-2xl border border-white/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Recent Matches</h3>
          <Link to="/admin/matches" className="text-grass-400 hover:text-grass-300 text-sm">
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {recentMatches.map((match, index) => (
            <div key={match._id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
              <div className="flex-1">
                <p className="text-white font-medium">{match.title}</p>
                <p className="text-white/60 text-sm">
                  {new Date(match.dateTime).toLocaleDateString()} • {match.players?.length || 0}/{match.maxPlayers} players
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  match.status === 'open' ? 'text-grass-400 bg-grass-400/10' :
                  match.status === 'completed' ? 'text-blue-400 bg-blue-400/10' :
                  'text-gray-400 bg-gray-400/10'
                }`}>
                  {match.status}
                </span>
                <p className="text-white font-medium">₹{match.costPerPlayer || 0}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        className="glass p-6 rounded-2xl border border-white/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/admin/matches" className="glass border border-white/20 hover:border-grass-400/50 p-4 rounded-xl text-center transition-all duration-300 hover:bg-grass-500/10">
            <FaFutbol className="text-grass-400 text-2xl mx-auto mb-2" />
            <p className="text-white text-sm">Manage Matches</p>
          </Link>
          <Link to="/admin/users" className="glass border border-white/20 hover:border-blue-400/50 p-4 rounded-xl text-center transition-all duration-300 hover:bg-blue-500/10">
            <FaUsers className="text-blue-400 text-2xl mx-auto mb-2" />
            <p className="text-white text-sm">Manage Users</p>
          </Link>
          <Link to="/admin/payments" className="glass border border-white/20 hover:border-green-400/50 p-4 rounded-xl text-center transition-all duration-300 hover:bg-green-500/10">
            <FaRupeeSign className="text-green-400 text-2xl mx-auto mb-2" />
            <p className="text-white text-sm">View Payments</p>
          </Link>
          <Link to="/admin/analytics" className="glass border border-white/20 hover:border-purple-400/50 p-4 rounded-xl text-center transition-all duration-300 hover:bg-purple-500/10">
            <FaChartBar className="text-purple-400 text-2xl mx-auto mb-2" />
            <p className="text-white text-sm">View Analytics</p>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

// Comprehensive Admin Components

// GOD MODE: Matches Management Component with Advanced Controls
const ManageMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [selectedMatches, setSelectedMatches] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.get('/admin/matches');
      if (response.data.success) {
        setMatches(response.data.data.matches);
      }
    } catch (error) {
      console.error('Error fetching matches:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };


  /* Removed advanced admin-only actions not supported by backend */
  // eslint-disable-next-line no-unused-vars
  const removePlayer = async (matchId, userId, reason = 'Removed by admin', forcePayment = false) => {
    if (window.confirm('Are you sure you want to remove this player from the match?')) {
      try {
        await api.delete(`/admin/matches/${matchId}/remove-player`, {
          data: { userId, reason, forcePayment },
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
          }
        });
        toast.success('Player removed successfully!');
        fetchMatches();
      } catch (error) {
        console.error('Error removing player:', error);
        toast.error('Failed to remove player');
      }
    }
  };

  // GOD MODE: Edit match details
  // eslint-disable-next-line no-unused-vars
  /*
    try {
      await api.put(`/admin/matches/edit?matchId=${matchId}`, updates, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      toast.success('Match updated successfully!');
      fetchMatches();
    } catch (error) {
      console.error('Error editing match:', error);
      toast.error('Failed to edit match');
    }
  };
  */

  // GOD MODE: View match players
  // eslint-disable-next-line no-unused-vars
  /* const viewMatchPlayers = async (matchId) => {
    try {
      const response = await api.get(`/admin/matches/${matchId}/players`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      if (response.data.success) {
        // You can implement a modal here to show players
        const players = response.data.data.players;
        toast.success(`Match has ${players.length} players`);
      }
    } catch (error) {
      console.error('Error fetching match players:', error);
      toast.error('Failed to load match players');
    }
  };
  */


  // Enhanced match management functions
  const editMatch = (match) => {
    setSelectedMatch(match);
    setShowEditModal(true);
  };

  const viewPlayers = (match) => {
    setSelectedMatch(match);
    setShowPlayersModal(true);
  };

  const forceCompleteMatch = async (matchId) => {
    if (window.confirm('Are you sure you want to force complete this match?')) {
      try {
        await adminAPI.post(`/admin/matches/${matchId}/force-complete`, {
          reason: 'Force completed by admin'
        });
        toast.success('Match force completed successfully');
        fetchMatches();
      } catch (error) {
        console.error('Error force completing match:', error);
        toast.error('Failed to force complete match');
      }
    }
  };

  const deleteMatch = async (matchId, permanent = false) => {
    const action = permanent ? 'delete' : 'cancel';
    const confirmText = permanent ? 
      'Are you sure you want to PERMANENTLY DELETE this match? This cannot be undone!' :
      'Are you sure you want to cancel this match?';
      
    if (window.confirm(confirmText)) {
      try {
        await adminAPI.delete(`/admin/matches/${matchId}`, { 
          data: { action, reason: `${action} by admin` } 
        });
        toast.success(`Match ${action}d successfully`);
        fetchMatches();
      } catch (error) {
        console.error(`Error ${action}ing match:`, error);
        toast.error(`Failed to ${action} match`);
      }
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedMatches.length === 0) {
      toast.error('Please select matches first');
      return;
    }

    const confirmText = `Are you sure you want to ${action} ${selectedMatches.length} matches?`;
    if (window.confirm(confirmText)) {
      try {
        await adminAPI.post('/admin/matches/bulk-actions', {
          action,
          matchIds: selectedMatches,
          reason: `Bulk ${action} by admin`
        });
        toast.success(`Bulk ${action} completed successfully`);
        setSelectedMatches([]);
        fetchMatches();
        setShowBulkModal(false);
      } catch (error) {
        console.error(`Error in bulk ${action}:`, error);
        toast.error(`Failed to ${action} matches`);
      }
    }
  };

  const toggleMatchSelection = (matchId) => {
    setSelectedMatches(prev => 
      prev.includes(matchId) 
        ? prev.filter(id => id !== matchId)
        : [...prev, matchId]
    );
  };

  const saveMatchChanges = async (updatedMatch) => {
    try {
      await adminAPI.put(`/admin/matches/${updatedMatch.matchId}`, updatedMatch);
      toast.success('Match updated successfully');
      fetchMatches();
      setShowEditModal(false);
      setSelectedMatch(null);
    } catch (error) {
      console.error('Error updating match:', error);
      toast.error('Failed to update match');
    }
  };

  const removePlayerFromMatch = async (matchId, userId, refund = false) => {
    if (window.confirm('Are you sure you want to remove this player?')) {
      try {
        await adminAPI.delete(`/admin/matches/${matchId}/players/${userId}`, {
          data: { refund }
        });
        toast.success(`Player removed ${refund ? 'with refund' : 'successfully'}`);
        fetchMatches();
      } catch (error) {
        console.error('Error removing player:', error);
        toast.error('Failed to remove player');
      }
    }
  };

  const filteredMatches = matches.filter(match => {
    if (filter === 'all') return true;
    return match.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Manage Matches</h2>
          <p className="text-white/70">View and manage all matches on the platform</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
          >
            <option value="all">All Matches</option>
            <option value="open">Open</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button 
            onClick={fetchMatches} 
            className="btn-primary text-sm px-4 py-2"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Total Matches</p>
          <p className="text-xl font-bold text-white">{matches.length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Open Matches</p>
          <p className="text-xl font-bold text-grass-400">{matches.filter(m => m.status === 'open').length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Completed</p>
          <p className="text-xl font-bold text-blue-400">{matches.filter(m => m.status === 'completed').length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Revenue</p>
          <p className="text-xl font-bold text-green-400">₹{matches.reduce((sum, m) => sum + (m.totalCost || 0), 0)}</p>
        </div>
      </div>

      {/* Matches Table */}
      <div className="glass p-6 rounded-2xl border border-white/20">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left text-white font-medium py-3">Match</th>
                <th className="text-left text-white font-medium py-3">Creator</th>
                <th className="text-left text-white font-medium py-3">Date</th>
                <th className="text-left text-white font-medium py-3">Players</th>
                <th className="text-left text-white font-medium py-3">Status</th>
                <th className="text-left text-white font-medium py-3">Revenue</th>
                <th className="text-left text-white font-medium py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatches.map((match) => (
                <tr 
                  key={match._id} 
                  className="border-b border-white/10 group hover:bg-white/5 transition-colors duration-200"
                >
                  <td className="py-4">
                    <div>
                      <p className="text-white font-medium">{match.title}</p>
                      <p className="text-white/60 text-sm">{match.location}</p>
                    </div>
                  </td>
                  <td className="py-4">
                    <div>
                      <p className="text-white/80 text-sm">{match.createdBy?.name || match.organizer?.name || 'Unknown'}</p>
                      <p className="text-white/50 text-xs">{match.createdBy?.email || match.organizer?.email || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="py-4 text-white/80">
                    {new Date(match.dateTime).toLocaleDateString()}
                  </td>
                  <td className="py-4 text-white/80">
                    {match.players?.length || 0}/{match.maxPlayers}
                  </td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      match.status === 'open' ? 'text-grass-400 bg-grass-400/10' :
                      match.status === 'completed' ? 'text-blue-400 bg-blue-400/10' :
                      'text-red-400 bg-red-400/10'
                    }`}>
                      {match.status}
                    </span>
                  </td>
                  <td className="py-4 text-white font-medium">
                    ₹{match.totalCost || 0}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center space-x-1 flex-wrap gap-1">
                      {/* Enhanced Admin Actions - Hidden by default, shown on row hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center space-x-1 flex-wrap gap-1">
                        <button 
                          onClick={() => editMatch(match)}
                          className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors duration-200"
                          title="Edit match details"
                        >
                          Edit
                        </button>
                        
                        <button 
                          onClick={() => viewPlayers(match)}
                          className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded transition-colors duration-200"
                          title="View and manage players"
                        >
                          Players
                        </button>

                        {match.status === 'open' && (
                          <>
                            <button 
                              onClick={() => forceCompleteMatch(match._id || match.matchId)}
                              className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition-colors duration-200"
                              title="Force complete match"
                            >
                              Complete
                            </button>
                            <button 
                              onClick={() => deleteMatch(match._id || match.matchId, false)}
                              className="text-xs bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded transition-colors duration-200"
                              title="Cancel match"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        
                        {match.status === 'started' && (
                          <button 
                            onClick={() => forceCompleteMatch(match._id || match.matchId)}
                            className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition-colors duration-200"
                            title="Force complete match"
                          >
                            Force Complete
                          </button>
                        )}

                        {match.status === 'completed' && (
                          <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                            ✓ Completed
                          </span>
                        )}
                        
                        {/* Always show delete button for admin */}
                        <button 
                          onClick={() => deleteMatch(match._id || match.matchId, true)}
                          className="text-xs bg-red-700 hover:bg-red-800 text-white px-2 py-1 rounded transition-colors duration-200"
                          title="Delete match permanently"
                        >
                          Delete
                        </button>
                        
                        <Link 
                          to={`/matches/${match._id || match.matchId}`} 
                          className="text-xs bg-grass-600 hover:bg-grass-700 text-white px-2 py-1 rounded transition-colors duration-200 flex items-center"
                          title="View match details"
                        >
                          <FaEye className="text-xs mr-1" />View
                        </Link>
                      </div>
                      
                      {/* Show a subtle hint when not hovering */}
                      <div className="opacity-100 group-hover:opacity-0 transition-opacity duration-300 text-white/40">
                        <span className="text-xs">Hover for actions</span>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Match Modal */}
      {showEditModal && selectedMatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass p-8 rounded-2xl border border-white/20 max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
            <h3 className="text-2xl font-bold text-white mb-6">Edit Match</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              saveMatchChanges(selectedMatch);
            }}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Title</label>
                    <input
                      type="text"
                      value={selectedMatch.title || ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, title: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">Location</label>
                    <input
                      type="text"
                      value={selectedMatch.location || ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, location: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Date & Time</label>
                    <input
                      type="datetime-local"
                      value={selectedMatch.dateTime ? new Date(selectedMatch.dateTime).toISOString().slice(0, 16) : ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, dateTime: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">Max Players</label>
                    <input
                      type="number"
                      min="6"
                      max="22"
                      value={selectedMatch.maxPlayers || ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, maxPlayers: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Total Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={selectedMatch.totalCost || ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, totalCost: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">Duration (minutes)</label>
                    <input
                      type="number"
                      min="30"
                      max="300"
                      value={selectedMatch.duration || ''}
                      onChange={(e) => setSelectedMatch({...selectedMatch, duration: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Description</label>
                  <textarea
                    value={selectedMatch.description || ''}
                    onChange={(e) => setSelectedMatch({...selectedMatch, description: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Status</label>
                  <select
                    value={selectedMatch.status || ''}
                    onChange={(e) => setSelectedMatch({...selectedMatch, status: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                  >
                    <option value="draft">Draft</option>
                    <option value="open">Open</option>
                    <option value="started">Started</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mt-6">
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedMatch(null);
                  }}
                  className="glass border border-white/20 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-white/10 flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Players Modal */}
      {showPlayersModal && selectedMatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass p-8 rounded-2xl border border-white/20 max-w-4xl w-full mx-4 max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Manage Players - {selectedMatch.title}</h3>
              <button
                onClick={() => {
                  setShowPlayersModal(false);
                  setSelectedMatch(null);
                }}
                className="text-white/60 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            {/* Match Info */}
            <div className="bg-white/5 p-4 rounded-xl mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-white/70">Date & Time</p>
                  <p className="text-white font-medium">{new Date(selectedMatch.dateTime).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-white/70">Players</p>
                  <p className="text-white font-medium">{selectedMatch.players?.length || 0}/{selectedMatch.maxPlayers}</p>
                </div>
                <div>
                  <p className="text-white/70">Status</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedMatch.status === 'open' ? 'text-grass-400 bg-grass-400/10' :
                    selectedMatch.status === 'completed' ? 'text-blue-400 bg-blue-400/10' :
                    'text-red-400 bg-red-400/10'
                  }`}>
                    {selectedMatch.status}
                  </span>
                </div>
                <div>
                  <p className="text-white/70">Cost per Player</p>
                  <p className="text-white font-medium">₹{selectedMatch.costPerPlayer || 0}</p>
                </div>
              </div>
            </div>

            {/* Players List */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white">Joined Players</h4>
              {selectedMatch.players && selectedMatch.players.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left text-white font-medium py-2">Player</th>
                        <th className="text-left text-white font-medium py-2">Join Date</th>
                        <th className="text-left text-white font-medium py-2">Payment Status</th>
                        <th className="text-left text-white font-medium py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedMatch.players.map((player, index) => (
                        <tr key={player.user?._id || index} className="border-b border-white/10">
                          <td className="py-3">
                            <div>
                              <p className="text-white font-medium">{player.user?.name || 'Unknown Player'}</p>
                              <p className="text-white/60 text-sm">{player.user?.email || 'N/A'}</p>
                            </div>
                          </td>
                          <td className="py-3 text-white/80">
                            {player.joinedAt ? new Date(player.joinedAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              player.paymentStatus === 'paid' ? 'text-green-400 bg-green-400/10' :
                              player.paymentStatus === 'pending' ? 'text-yellow-400 bg-yellow-400/10' :
                              'text-red-400 bg-red-400/10'
                            }`}>
                              {player.paymentStatus || 'unpaid'}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => removePlayerFromMatch(
                                  selectedMatch._id || selectedMatch.matchId,
                                  player.user?._id,
                                  false
                                )}
                                className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                                title="Remove player"
                              >
                                Remove
                              </button>
                              {player.paymentStatus === 'paid' && (
                                <button
                                  onClick={() => removePlayerFromMatch(
                                    selectedMatch._id || selectedMatch.matchId,
                                    player.user?._id,
                                    true
                                  )}
                                  className="text-xs bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded"
                                  title="Remove with refund"
                                >
                                  Remove + Refund
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 bg-white/5 rounded-xl">
                  <p className="text-white/60">No players have joined this match yet.</p>
                </div>
              )}
            </div>
            
            {/* Close Button */}
            <div className="flex justify-end mt-6">
              <button
                onClick={() => {
                  setShowPlayersModal(false);
                  setSelectedMatch(null);
                }}
                className="glass border border-white/20 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Users Management Component with Real Data
const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  // Statistics are calculated from the users array directly
  const [filter, setFilter] = useState('all');
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.get('/admin/users');
      if (response.data.success) {
        const rawUsers = response.data.data.users;
        const mapped = rawUsers.map(u => ({ ...u, status: u.isActive ? 'active' : 'inactive' }));
        setUsers(mapped);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (user) => {
    const isActive = user.status === 'active';
    const action = isActive ? 'suspend' : 'activate';
    const confirmMessage = isActive 
      ? `Are you sure you want to suspend ${user.name}?\n\nSuspended users:\n• Cannot log into their account\n• Cannot join or create matches\n• Will be automatically removed from upcoming matches\n• Account data remains intact for reactivation`
      : `Are you sure you want to activate ${user.name}?\n\nThis will restore full account access.`;
    
    if (!window.confirm(confirmMessage)) {
      return;
    }
    
    try {
      await adminAPI.put(`/admin/users/${user._id || user.id}`, {
        isActive: !isActive
      });
      toast.success(`User ${action}d successfully!`);
      fetchUsers(); // Refresh data
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error(`Failed to ${action} user`);
    }
  };

  const banUser = async (user) => {
    const reason = window.prompt(
      `Permanently ban ${user.name}?\n\nThis will:\n• Permanently disable their account\n• Remove them from all matches\n• Cancel pending payments\n• Cannot be easily undone\n\nEnter ban reason:`,
      'Violation of terms of service'
    );
    
    if (!reason || reason.trim() === '') {
      return;
    }
    
    if (!window.confirm(`FINAL WARNING: Permanently ban ${user.name}?\n\nReason: ${reason}\n\nThis action cannot be undone easily.`)) {
      return;
    }
    
    try {
      await adminAPI.put(`/admin/users/${user._id || user.id}`, {
        isBanned: true,
        banReason: reason
      });
      toast.success('User banned permanently');
      fetchUsers();
    } catch (error) {
      console.error('Error banning user:', error);
      toast.error('Failed to ban user');
    }
  };

  const deleteUserAccount = async (user) => {
    const hasActiveMatches = user.stats?.totalMatches > 0;
    const confirmMessage = hasActiveMatches
      ? `WARNING: ${user.name} has participated in matches!\n\nDeleting will:\n• Permanently remove user account\n• Remove from all matches (may require manual cleanup)\n• Delete all user data\n• CANNOT be undone\n\nType 'DELETE' to confirm:`
      : `Delete ${user.name}'s account permanently?\n\nThis will:\n• Permanently remove user account\n• Delete all user data\n• CANNOT be undone\n\nType 'DELETE' to confirm:`;
    
    const confirmation = window.prompt(confirmMessage);
    if (confirmation !== 'DELETE') {
      toast.error('Account deletion cancelled - must type DELETE exactly');
      return;
    }
    
    try {
      await adminAPI.delete(`/admin/users/${user._id || user.id}`);
      toast.success('User account deleted permanently');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user account');
    }
  };

  const changeUserRole = async (userId, newRole) => {
    try {
      await adminAPI.put(`/admin/users/${userId}`, {
        role: newRole
      });
      toast.success(`User role changed to ${newRole}!`);
      fetchUsers(); // Refresh data
    } catch (error) {
      console.error('Error changing user role:', error);
      toast.error('Failed to change user role');
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setEditingUser(null);
    setShowEditModal(false);
  };

  const handleSaveUserChanges = async (updatedUser) => {
    try {
      await adminAPI.put(`/admin/users/${updatedUser._id || updatedUser.email}`, updatedUser);
      toast.success('User updated successfully!');
      fetchUsers(); // Refresh data
      handleCloseEditModal();
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const filteredUsers = users.filter(user => {
    if (filter === 'all') return true;
    if (filter === 'active') return user.status === 'active';
    if (filter === 'inactive') return user.status === 'inactive';
    if (filter === 'admins') return user.role === 'admin';
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Manage Users</h2>
          <p className="text-white/70">View and manage all platform users</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="admins">Admins</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Total Users</p>
          <p className="text-xl font-bold text-white">{users.length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Active Users</p>
          <p className="text-xl font-bold text-grass-400">{users.filter(u => u.status === 'active').length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Admins</p>
          <p className="text-xl font-bold text-blue-400">{users.filter(u => u.role === 'admin').length}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">New This Month</p>
          <p className="text-xl font-bold text-purple-400">{users.filter(u => {
            const userDate = new Date(u.createdAt);
            const now = new Date();
            return userDate.getMonth() === now.getMonth() && userDate.getFullYear() === now.getFullYear();
          }).length}</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass p-6 rounded-2xl border border-white/20">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left text-white font-medium py-3">User</th>
                <th className="text-left text-white font-medium py-3">Role</th>
                <th className="text-left text-white font-medium py-3">Status</th>
                <th className="text-left text-white font-medium py-3">Matches</th>
                <th className="text-left text-white font-medium py-3">Joined</th>
                <th className="text-left text-white font-medium py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id || user.email} className="border-b border-white/10 group hover:bg-white/5 transition-colors duration-200">
                  <td className="py-4">
                    <div>
                      <p className="text-white font-medium">{user.name}</p>
                      <p className="text-white/60 text-sm">{user.email}</p>
                    </div>
                  </td>
                  <td className="py-4">
                    <select 
                      value={user.role} 
                      onChange={(e) => changeUserRole(user._id || user.email, e.target.value)}
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm min-w-[90px] hover:bg-white/20 hover:border-white/40 focus:outline-none focus:border-grass-400 focus:bg-white/20 transition-all duration-200 cursor-pointer"
                      style={{
                        backgroundImage: 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%23ffffff\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'m6 8 4 4 4-4\'/%3e%3c/svg%3e")',
                        backgroundPosition: 'right 8px center',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '16px',
                        paddingRight: '32px',
                        appearance: 'none'
                      }}
                    >
                      <option value="player" className="bg-gray-800 text-white">Player</option>
                      <option value="admin" className="bg-gray-800 text-white">Admin</option>
                    </select>
                  </td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.status === 'active' ? 'text-grass-400 bg-grass-400/10' : 'text-red-400 bg-red-400/10'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="py-4 text-white/80">{user.stats?.totalMatches || 0}</td>
                  <td className="py-4 text-white/80">
                    {new Date(user.stats?.joinDate || user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center space-x-1 flex-wrap gap-1">
                      {/* Primary Action - Suspend/Activate */}
                      <button 
                        onClick={() => toggleUserStatus(user)}
                        className={`text-xs px-2 py-1 rounded transition-colors duration-200 ${
                          user.status === 'active' 
                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                            : 'bg-grass-600 hover:bg-grass-700 text-white'
                        }`}
                        title={user.status === 'active' 
                          ? 'Suspend user account (temporarily disable)'
                          : 'Activate user account (restore access)'
                        }
                      >
                        {user.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      
                      {/* Edit User Details */}
                      <button 
                        onClick={() => handleEditUser(user)}
                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors duration-200"
                        title="Edit user profile and settings"
                      >
                        Edit
                      </button>
                      
                      {/* Ban User (permanent) */}
                      {user.status === 'active' && (
                        <button 
                          onClick={() => banUser(user)}
                          className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-2 py-1 rounded transition-colors duration-200"
                          title="Permanently ban user (cannot login, severe action)"
                        >
                          Ban
                        </button>
                      )}
                      
                      {/* Delete Account (permanent) */}
                      <button 
                        onClick={() => deleteUserAccount(user)}
                        className="text-xs bg-red-700 hover:bg-red-800 text-white px-2 py-1 rounded transition-colors duration-200"
                        title="Permanently delete user account and all data (irreversible)"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass p-8 rounded-2xl border border-white/20 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold text-white mb-6">Edit User</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleSaveUserChanges(editingUser);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">Name</label>
                  <input
                    type="text"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">Email</label>
                  <input
                    type="email"
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">Role</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({...editingUser, role: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                  >
                    <option value="player">Player</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-4 mt-6">
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleCloseEditModal}
                  className="glass border border-white/20 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-white/10 flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Payments Overview Component
const ViewPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.get('/admin/payments');
      if (response.data.success) {
        setPayments(response.data.data.payments);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to load payments');
      // Set empty array to prevent errors if API fails
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayment = async (paymentId) => {
    try {
      await adminAPI.put(`/admin/payments/${paymentId}`, { status: 'paid' });
      toast.success('Payment approved successfully!');
      fetchPayments();
    } catch (error) {
      console.error('Error approving payment:', error);
      toast.error('Failed to approve payment');
    }
  };

  const handleRetryPayment = async (paymentId) => {
    try {
      await adminAPI.post(`/admin/payments/${paymentId}/retry`);
      toast.success('Payment retry initiated!');
      fetchPayments();
    } catch (error) {
      console.error('Error retrying payment:', error);
      toast.error('Failed to retry payment');
    }
  };

  const handleShowPaymentDetails = (payment) => {
    setSelectedPayment(payment);
    setShowDetailsModal(true);
  };

  const handleCloseDetailsModal = () => {
    setSelectedPayment(null);
    setShowDetailsModal(false);
  };

  const filteredPayments = payments.filter(payment => {
    if (filter === 'all') return true;
    return payment.status === filter;
  });

  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingAmount = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + (p.amount || 0), 0);
  const completedPayments = payments.filter(p => p.status === 'paid').length;
  const totalPayments = payments.length;
  const successRate = totalPayments > 0 ? Math.round((completedPayments / totalPayments) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Payments Overview</h2>
          <p className="text-white/70">Monitor all payment transactions</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Total Revenue</p>
          <p className="text-xl font-bold text-green-400">₹{totalRevenue}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Pending Payments</p>
          <p className="text-xl font-bold text-yellow-400">₹{pendingAmount}</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Success Rate</p>
          <p className="text-xl font-bold text-blue-400">{successRate}%</p>
        </div>
        <div className="glass p-4 rounded-xl border border-white/20">
          <p className="text-white/70 text-sm">Failed Payments</p>
          <p className="text-xl font-bold text-red-400">{payments.filter(p => p.status === 'failed').length}</p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="glass p-6 rounded-2xl border border-white/20">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left text-white font-medium py-3">User</th>
                <th className="text-left text-white font-medium py-3">Match</th>
                <th className="text-left text-white font-medium py-3">Amount</th>
                <th className="text-left text-white font-medium py-3">Method</th>
                <th className="text-left text-white font-medium py-3">Status</th>
                <th className="text-left text-white font-medium py-3">Date</th>
                <th className="text-left text-white font-medium py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment._id} className="border-b border-white/10">
                  <td className="py-4 text-white font-medium">{payment.playerName}</td>
                  <td className="py-4 text-white/80">{payment.matchTitle}</td>
                  <td className="py-4 text-white font-medium">₹{payment.amount}</td>
                  <td className="py-4 text-white/80">{payment.method}</td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      payment.status === 'paid' ? 'text-green-400 bg-green-400/10' :
                      payment.status === 'pending' ? 'text-yellow-400 bg-yellow-400/10' :
                      payment.status === 'failed' ? 'text-red-400 bg-red-400/10' :
                      'text-blue-400 bg-blue-400/10'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-4 text-white/80">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center space-x-2">
                      {payment.status === 'pending' && (
                        <button 
                          onClick={() => handleApprovePayment(payment._id)}
                          className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                        >
                          Approve
                        </button>
                      )}
                      {payment.status === 'failed' && (
                        <button 
                          onClick={() => handleRetryPayment(payment._id)}
                          className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                        >
                          Retry
                        </button>
                      )}
                      <button 
                        onClick={() => handleShowPaymentDetails(payment)}
                        className="text-xs bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded"
                      >
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Details Modal */}
      {showDetailsModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass p-8 rounded-2xl border border-white/20 max-w-lg w-full mx-4">
            <h3 className="text-2xl font-bold text-white mb-6">Payment Details</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/70 text-sm">Player Name</p>
                  <p className="text-white font-medium">{selectedPayment.playerName}</p>
                </div>
                <div>
                  <p className="text-white/70 text-sm">Amount</p>
                  <p className="text-white font-medium">₹{selectedPayment.amount}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/70 text-sm">Status</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium inline-block ${
                    selectedPayment.status === 'paid' ? 'text-green-400 bg-green-400/10' :
                    selectedPayment.status === 'pending' ? 'text-yellow-400 bg-yellow-400/10' :
                    selectedPayment.status === 'failed' ? 'text-red-400 bg-red-400/10' :
                    'text-blue-400 bg-blue-400/10'
                  }`}>
                    {selectedPayment.status}
                  </span>
                </div>
                <div>
                  <p className="text-white/70 text-sm">Method</p>
                  <p className="text-white font-medium">{selectedPayment.method}</p>
                </div>
              </div>
              <div>
                <p className="text-white/70 text-sm">Match</p>
                <p className="text-white font-medium">{selectedPayment.matchTitle}</p>
              </div>
              <div>
                <p className="text-white/70 text-sm">Date</p>
                <p className="text-white font-medium">{new Date(selectedPayment.createdAt).toLocaleDateString()}</p>
              </div>
              {selectedPayment.transactionId && (
                <div>
                  <p className="text-white/70 text-sm">Transaction ID</p>
                  <p className="text-white font-medium font-mono text-sm">{selectedPayment.transactionId}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-end space-x-4 mt-6">
              <button
                onClick={handleCloseDetailsModal}
                className="glass border border-white/20 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Analytics Dashboard Component
const ViewAnalytics = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState({
    userGrowth: { current: 0, previous: 0, change: 0 },
    matchActivity: { current: 0, previous: 0, change: 0 },
    revenue: { current: 0, previous: 0, change: 0 },
    engagement: { current: 0, previous: 0, change: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [popularLocations, setPopularLocations] = useState([]);

  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminAPI.get(`/admin/analytics?timeRange=${timeRange}`);
      if (response.data?.success) {
        const data = response.data?.data || {};
        const metrics = data.metrics || {
          userGrowth: { current: 0, previous: 0, change: 0 },
          matchActivity: { current: 0, previous: 0, change: 0 },
          revenue: { current: 0, previous: 0, change: 0 },
          engagement: { current: 0, previous: 0, change: 0 }
        };
        setAnalyticsData(metrics);
        setPopularLocations(data.popularLocations || []);
      } else {
        // Fallback to zeros if API doesn't provide analytics yet
        setAnalyticsData({
          userGrowth: { current: 0, previous: 0, change: 0 },
          matchActivity: { current: 0, previous: 0, change: 0 },
          revenue: { current: 0, previous: 0, change: 0 },
          engagement: { current: 0, previous: 0, change: 0 }
        });
        setPopularLocations([]);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Keep safe defaults to avoid runtime crash
      setAnalyticsData({
        userGrowth: { current: 0, previous: 0, change: 0 },
        matchActivity: { current: 0, previous: 0, change: 0 },
        revenue: { current: 0, previous: 0, change: 0 },
        engagement: { current: 0, previous: 0, change: 0 }
      });
      setPopularLocations([]);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Analytics Dashboard</h2>
          <p className="text-white/70">Track platform performance and insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
          >
            <option value="1d">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 3 Months</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/20">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/70 text-sm">User Growth</p>
            <span className="text-grass-400 text-xs">↗ +{analyticsData.userGrowth.change}%</span>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{analyticsData.userGrowth.current}</p>
          <p className="text-white/60 text-xs">vs {analyticsData.userGrowth.previous} last period</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/20">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/70 text-sm">Match Activity</p>
            <span className="text-grass-400 text-xs">↗ +{analyticsData.matchActivity.change}%</span>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{analyticsData.matchActivity.current}</p>
          <p className="text-white/60 text-xs">vs {analyticsData.matchActivity.previous} last period</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/20">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/70 text-sm">Revenue</p>
            <span className="text-grass-400 text-xs">↗ +{analyticsData.revenue.change}%</span>
          </div>
          <p className="text-2xl font-bold text-white mb-1">₹{analyticsData.revenue.current}</p>
          <p className="text-white/60 text-xs">vs ₹{analyticsData.revenue.previous} last period</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/20">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/70 text-sm">User Engagement</p>
            <span className="text-grass-400 text-xs">↗ +{analyticsData.engagement.change}%</span>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{analyticsData.engagement.current}%</p>
          <p className="text-white/60 text-xs">vs {analyticsData.engagement.previous}% last period</p>
        </div>
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/20">
          <h3 className="text-lg font-bold text-white mb-4">User Registration Trend</h3>
          <div className="h-64 flex items-center justify-center bg-white/5 rounded-xl">
            <div className="text-center">
              <FaChartBar className="text-4xl text-grass-400 mx-auto mb-2" />
              <p className="text-white/70">Chart visualization would go here</p>
              <p className="text-white/50 text-sm">Integration with Chart.js or similar</p>
            </div>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/20">
          <h3 className="text-lg font-bold text-white mb-4">Revenue Analytics</h3>
          <div className="h-64 flex items-center justify-center bg-white/5 rounded-xl">
            <div className="text-center">
              <FaChartBar className="text-4xl text-blue-400 mx-auto mb-2" />
              <p className="text-white/70">Revenue chart would go here</p>
              <p className="text-white/50 text-sm">Daily/Weekly/Monthly revenue tracking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Locations */}
      <div className="glass p-6 rounded-2xl border border-white/20">
        <h3 className="text-lg font-bold text-white mb-4">Popular Match Locations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {popularLocations.length > 0 ? popularLocations.map((locationData, index) => (
            <div key={index} className="bg-white/5 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-white font-medium">{locationData.location}</p>
                <span className="text-grass-400 text-sm">{locationData.count} matches</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div 
                  className="bg-grass-400 h-2 rounded-full"
                  style={{ width: `${locationData.percentage || 50}%` }}
                />
              </div>
            </div>
          )) : (
            <div className="col-span-3 text-center py-8">
              <p className="text-white/60">No location data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                🛡️ Admin Dashboard
              </h1>
              <p className="text-white/70">
                Manage your PlaySplit platform
              </p>
            </div>
            <div className="text-right">
              <p className="text-grass-400 font-medium">Admin Access</p>
              <p className="text-white/60 text-sm">
                {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 bg-white/10 rounded-xl p-1 mb-6">
            <Link
              to="/admin"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Overview
            </Link>
            <Link
              to="/admin/matches"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/matches' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Matches
            </Link>
            <Link
              to="/admin/users"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/users' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Users
            </Link>
            <Link
              to="/admin/payments"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/payments' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Payments
            </Link>
            <Link
              to="/admin/analytics"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/analytics' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Analytics
            </Link>
            <Link
              to="/admin/reports"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/reports' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <FaFileAlt className="inline mr-1" />Reports
            </Link>
            <Link
              to="/admin/settings"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === '/admin/settings' 
                  ? 'bg-grass-600 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <FaCog className="inline mr-1" />Settings
            </Link>
          </div>
        </motion.div>

        {/* Content */}
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/matches" element={<ManageMatches />} />
          <Route path="/users" element={<ManageUsers />} />
          <Route path="/payments" element={<ViewPayments />} />
          <Route path="/analytics" element={<ViewAnalytics />} />
          <Route path="/reports" element={<AdminReports />} />
          <Route path="/settings" element={<AdminSettings />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
