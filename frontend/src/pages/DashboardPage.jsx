import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaFutbol, 
  FaUsers, 
  FaCreditCard, 
  FaCalendar,
  FaPlus
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import api, { endpoints } from '../config/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const DashboardPage = () => {
  const { userProfile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [joinedMatches, setJoinedMatches] = useState([]);
  const [organizedMatches, setOrganizedMatches] = useState([]);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch matches the user joined
        const [userMatchesRes, userPaymentsRes] = await Promise.all([
          api.get(endpoints.users.matches, { params: { limit: 50 } }).catch((e) => {
            console.warn('Failed to fetch user matches:', e.response?.status, e.response?.data?.message || e.message);
            return { data: { success: false, data: { matches: [] } }, _error: e };
          }),
          api.get(endpoints.users.payments, { params: { limit: 50 } }).catch((e) => {
            console.warn('Failed to fetch user payments:', e.response?.status, e.response?.data?.message || e.message);
            return { data: { success: false, data: { payments: [] } }, _error: e };
          }),
        ]);

        if (!isMounted) return;

        const allMatches = userMatchesRes.data?.data?.matches || [];
        const ps = userPaymentsRes.data?.data?.payments || [];

        const jm = allMatches.filter(m => m.userRole !== 'organizer');
        const om = allMatches.filter(m => m.userRole === 'organizer');

        setJoinedMatches(jm);
        setOrganizedMatches(om);
        setPayments(Array.isArray(ps) ? ps : []);
      } catch (e) {
        if (!isMounted) return;
        console.error('Error loading dashboard data:', e);
        setError('Failed to load some dashboard data');
      } finally {
        if (!isMounted) return;
        setLoading(false);
      }
    })();

    return () => { isMounted = false; };
  }, []);

  const stats = useMemo(() => {
    const matchesPlayed = joinedMatches.length;
    const matchesOrganized = organizedMatches.length;
    const totalPayments = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    return { matchesPlayed, matchesOrganized, totalPayments };
  }, [joinedMatches, organizedMatches, payments]);

  const recentActivity = useMemo(() => {
    const matchActivities = [...joinedMatches, ...organizedMatches]
      .map(m => ({
        type: 'match',
        action: organizedMatches.find(om => (om._id || om.id) === (m._id || m.id)) ? 'Created match' : 'Joined match',
        details: m.title || m.name || 'Match',
        time: m.dateTime || m.createdAt,
      }));

    const paymentActivities = payments.map(p => ({
      type: 'payment',
      action: p.status === 'paid' ? 'Payment completed' : (p.status || 'Payment'),
      details: p.match?.title || p.description || 'Payment',
      time: p.createdAt,
    }));

    // Merge and sort by time desc
    const merged = [...matchActivities, ...paymentActivities]
      .filter(a => a.time)
      .sort((a, b) => new Date(b.time) - new Date(a.time));

    return merged.slice(0, 10);
  }, [joinedMatches, organizedMatches, payments]);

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
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {userProfile?.name || userProfile?.email || 'Player'}! 🏆
          </h1>
          <p className="text-white/70">
            Manage your matches and payments in one place.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 text-yellow-300 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            {/* Stats Cards (real-time, no hardcoded values) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {[
                { icon: FaFutbol, title: 'Matches Played', value: String(stats.matchesPlayed), color: 'from-green-500 to-grass-600' },
                { icon: FaUsers, title: 'Matches Organized', value: String(stats.matchesOrganized), color: 'from-blue-500 to-blue-600' },
                { icon: FaCreditCard, title: 'Total Payments', value: `₹${stats.totalPayments}`, color: 'from-purple-500 to-purple-600' },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.title}
                    className="glass p-6 rounded-2xl border border-white/20"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                  >
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${stat.color} mb-4`}>
                      <Icon className="text-xl text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
                    <p className="text-white/70 text-sm">{stat.title}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Actions */}
            <motion.div
              className="glass p-8 rounded-2xl border border-white/20 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link to="/create-match" className="btn-primary flex items-center justify-center py-4 hover:scale-105 transition-transform">
                  <FaPlus className="mr-2" />
                  Create Match
                </Link>
                <Link to="/matches" className="glass border border-white/20 hover:border-grass-400/50 text-white px-6 py-4 rounded-xl transition-all duration-300 hover:bg-white/10 flex items-center justify-center hover:scale-105">
                  <FaCalendar className="mr-2" />
                  View Matches
                </Link>
                <Link to="/payments" className="glass border border-white/20 hover:border-grass-400/50 text-white px-6 py-4 rounded-xl transition-all duration-300 hover:bg-white/10 flex items-center justify-center hover:scale-105">
                  <FaCreditCard className="mr-2" />
                  Payment History
                </Link>
              </div>
            </motion.div>

            {/* Recent Activity (real-time, empty when none) */}
            <motion.div
              className="glass p-8 rounded-2xl border border-white/20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
              {recentActivity.length === 0 ? (
                <div className="text-white/60 text-center py-8">No recent activity</div>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <motion.div
                      key={`${activity.type}-${index}`}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index, duration: 0.4 }}
                    >
                      <div>
                        <p className="text-white font-medium">{activity.action}</p>
                        <p className="text-white/70 text-sm">{activity.details}</p>
                      </div>
                      <span className="text-white/60 text-sm">{new Date(activity.time).toLocaleString()}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
