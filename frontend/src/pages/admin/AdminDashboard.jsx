import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  FaUsers,
  FaFutbol,
  FaRupeeSign,
  FaChartBar,
  FaClock,
  FaEdit,
  FaCheck,
  FaTimes,
  FaEye,
  FaCrown
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../config/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

// TEMPORARY: Debug API helper with admin token
const debugAPI = {
  get: (url, config = {}) => {
    return api.get(url, {
      ...config,
      headers: {
        ...config.headers,
        'Authorization': 'Bearer debug-admin-token'
      }
    });
  },
  post: (url, data, config = {}) => {
    return api.post(url, data, {
      ...config,
      headers: {
        ...config.headers,
        'Authorization': 'Bearer debug-admin-token'
      }
    });
  },
  put: (url, data, config = {}) => {
    return api.put(url, data, {
      ...config,
      headers: {
        ...config.headers,
        'Authorization': 'Bearer debug-admin-token'
      }
    });
  }
};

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
        const matchesResponse = await api.get('/matches');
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
        const usersResponse = await debugAPI.get('/admin/users');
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
  // Future features: Modal states for editing matches and managing players
  // const [selectedMatch, setSelectedMatch] = useState(null);
  // const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response = await api.get('/matches');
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

  // GOD MODE: Force complete match with payment collection
  const forceCompleteMatch = async (matchId, collectPayments = true) => {
    try {
      await api.post('/admin/matches', {
        action: 'force-complete',
        matchId,
        collectPayments,
        sendNotifications: true
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      toast.success('Match force completed successfully!');
      fetchMatches();
    } catch (error) {
      console.error('Error force completing match:', error);
      toast.error('Failed to force complete match');
    }
  };

  // GOD MODE: Remove player from match with payment enforcement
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
  const editMatch = async (matchId, updates) => {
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

  // GOD MODE: View match players
  // eslint-disable-next-line no-unused-vars
  const viewMatchPlayers = async (matchId) => {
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

  const updateMatchStatus = async (matchId, newStatus) => {
    try {
      await api.put(`/admin/matches?matchId=${matchId}`, { status: newStatus }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      toast.success(`Match ${newStatus} successfully`);
      fetchMatches();
    } catch (error) {
      console.error('Error updating match:', error);
      toast.error('Failed to update match');
    }
  };

  const deleteMatch = async (matchId) => {
    if (window.confirm('Are you sure you want to delete this match? This action cannot be undone.')) {
      try {
        await api.delete(`/admin/matches?matchId=${matchId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
          }
        });
        toast.success('Match deleted successfully');
        fetchMatches();
      } catch (error) {
        console.error('Error deleting match:', error);
        toast.error('Failed to delete match');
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
                <th className="text-left text-white font-medium py-3">Date</th>
                <th className="text-left text-white font-medium py-3">Players</th>
                <th className="text-left text-white font-medium py-3">Status</th>
                <th className="text-left text-white font-medium py-3">Revenue</th>
                <th className="text-left text-white font-medium py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatches.map((match) => (
                <tr key={match._id} className="border-b border-white/10">
                  <td className="py-4">
                    <div>
                      <p className="text-white font-medium">{match.title}</p>
                      <p className="text-white/60 text-sm">{match.location}</p>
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
                    <div className="flex items-center space-x-1 flex-wrap">
                      {/* GOD MODE: Enhanced Actions */}
                      {match.status === 'open' && (
                        <>
                          <button 
                            onClick={() => forceCompleteMatch(match.matchId, true)}
                            className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded flex items-center gap-1"
                            title="Force complete with payment collection"
                          >
                            <FaCrown className="text-xs" />
                            Force Complete
                          </button>
                          <button 
                            onClick={() => toast.info('Edit match feature coming soon!')}
                            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded flex items-center gap-1"
                            title="Edit match details"
                          >
                            <FaEdit className="text-xs" />
                            Edit
                          </button>
                          <button 
                            onClick={() => updateMatchStatus(match.matchId, 'cancelled')}
                            className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded flex items-center gap-1"
                          >
                            <FaTimes className="text-xs" />
                            Cancel
                          </button>
                          <button 
                            onClick={() => deleteMatch(match.matchId)}
                            className="text-xs bg-red-800 hover:bg-red-900 text-white px-2 py-1 rounded flex items-center gap-1"
                            title="Delete match permanently"
                          >
                            <FaTimes className="text-xs" />
                            Delete
                          </button>
                        </>
                      )}
                      {match.status === 'completed' && (
                        <button 
                          className="text-xs bg-green-600 text-white px-2 py-1 rounded flex items-center gap-1"
                          title="Match completed"
                        >
                          <FaCheck className="text-xs" />
                          Completed
                        </button>
                      )}
                      <Link 
                        to={`/match/${match.matchId}`} 
                        className="text-xs bg-grass-600 hover:bg-grass-700 text-white px-2 py-1 rounded flex items-center gap-1"
                      >
                        <FaEye className="text-xs" />
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Users Management Component with Real Data
const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  // Statistics are calculated from the users array directly
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await debugAPI.get('/admin/users');
      if (response.data.success) {
        setUsers(response.data.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await api.put('/admin/manage-users', {
        userId,
        action: 'toggle-status'
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      toast.success('User status updated!');
      fetchUsers(); // Refresh data
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const changeUserRole = async (userId, newRole) => {
    try {
      await api.put('/admin/manage-users', {
        userId,
        action: 'change-role',
        newRole
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || 'admin-token'}`
        }
      });
      toast.success(`User role changed to ${newRole}!`);
      fetchUsers(); // Refresh data
    } catch (error) {
      console.error('Error changing user role:', error);
      toast.error('Failed to change user role');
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
                <tr key={user._id || user.email} className="border-b border-white/10">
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
                      className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm"
                    >
                      <option value="player">Player</option>
                      <option value="admin">Admin</option>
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
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => toggleUserStatus(user._id || user.email)}
                        className={`text-xs px-3 py-1 rounded ${
                          user.status === 'active' 
                            ? 'bg-red-600 hover:bg-red-700 text-white' 
                            : 'bg-grass-600 hover:bg-grass-700 text-white'
                        }`}
                      >
                        {user.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Payments Overview Component
const ViewPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await debugAPI.get('/admin/payments');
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
                        <button className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">
                          Approve
                        </button>
                      )}
                      {payment.status === 'failed' && (
                        <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">
                          Retry
                        </button>
                      )}
                      <button className="text-xs bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded">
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
      const response = await debugAPI.get(`/admin/analytics?timeRange=${timeRange}`);
      if (response.data.success) {
        const data = response.data.data;
        setAnalyticsData(data.metrics);
        setPopularLocations(data.popularLocations || []);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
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
          </div>
        </motion.div>

        {/* Content */}
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/matches" element={<ManageMatches />} />
          <Route path="/users" element={<ManageUsers />} />
          <Route path="/payments" element={<ViewPayments />} />
          <Route path="/analytics" element={<ViewAnalytics />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
