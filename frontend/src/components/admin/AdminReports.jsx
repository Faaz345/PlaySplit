import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FaDownload,
  FaChartLine,
  FaUsers,
  FaFutbol,
  FaRupeeSign,
  FaCalendarAlt,
  FaFileExport,
  FaPrint
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../config/api';
import LoadingSpinner from '../ui/LoadingSpinner';

const AdminReports = () => {
  const [reportType, setReportType] = useState('revenue');
  const [dateRange, setDateRange] = useState('30d');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');

  useEffect(() => {
    generateReport();
  }, [reportType, dateRange]);

  const generateReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: reportType,
        period: dateRange
      });

      if (dateRange === 'custom' && customDateFrom && customDateTo) {
        params.append('dateFrom', customDateFrom);
        params.append('dateTo', customDateTo);
      }

      try {
        const response = await api.get(`/admin/reports/summary?${params}`);
        if (response.data.success) {
          setReportData(response.data.data.report);
        }
      } catch (apiError) {
        console.log('Reports endpoint not available, showing placeholder data');
        // Show placeholder data instead of error
        setReportData({
          summary: {
            users: { total: 0, active: 0, new: 0, banned: 0 },
            matches: { total: 0, new: 0, byStatus: { completed: 0, open: 0, started: 0, cancelled: 0 } },
            payments: { totalRevenue: 0, total: 0, byStatus: { paid: 0 }, byMethod: {} }
          },
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString()
        });
        // Only show error if it's not a 404
        if (apiError.response?.status !== 404) {
          toast.error('Failed to generate report');
        } else {
          toast.info('Reports feature coming soon - showing placeholder');
        }
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (format) => {
    try {
      const params = new URLSearchParams({
        type: reportType,
        format,
        dateFrom: customDateFrom,
        dateTo: customDateTo
      });

      const response = await api.get(`/admin/system/export?${params}`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], {
        type: format === 'csv' ? 'text/csv' : 'application/json'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `playsplit_${reportType}_report_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Failed to export report');
    }
  };

  const printReport = () => {
    window.print();
  };

  const getReportTitle = () => {
    switch (reportType) {
      case 'revenue': return 'Revenue Analysis Report';
      case 'users': return 'User Activity Report';
      case 'matches': return 'Match Performance Report';
      case 'payments': return 'Payment Transaction Report';
      default: return 'Admin Report';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">📊 Analytics & Reports</h2>
          <p className="text-white/70">Generate comprehensive reports and analytics</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <button
            onClick={() => exportReport('json')}
            className="btn-secondary flex items-center gap-2"
            disabled={loading}
          >
            <FaDownload /> Export JSON
          </button>
          <button
            onClick={() => exportReport('csv')}
            className="btn-secondary flex items-center gap-2"
            disabled={loading}
          >
            <FaFileExport /> Export CSV
          </button>
          <button
            onClick={printReport}
            className="btn-secondary flex items-center gap-2"
          >
            <FaPrint /> Print
          </button>
        </div>
      </motion.div>

      {/* Report Controls */}
      <motion.div
        className="glass p-6 rounded-2xl border border-white/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-white font-medium mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
            >
              <option value="revenue">Revenue Analysis</option>
              <option value="users">User Activity</option>
              <option value="matches">Match Performance</option>
              <option value="payments">Payment Transactions</option>
            </select>
          </div>

          <div>
            <label className="block text-white font-medium mb-2">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 3 Months</option>
              <option value="1y">Last Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          {dateRange === 'custom' && (
            <>
              <div>
                <label className="block text-white font-medium mb-2">From Date</label>
                <input
                  type="date"
                  value={customDateFrom}
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">To Date</label>
                <input
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={generateReport}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? <LoadingSpinner size="sm" /> : <FaChartLine />}
            Generate Report
          </button>
        </div>
      </motion.div>

      {/* Report Content */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {!loading && reportData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Report Header */}
          <div className="glass p-6 rounded-2xl border border-white/20 print:shadow-none">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white">{getReportTitle()}</h3>
              <div className="text-white/70">
                <p>Generated: {new Date().toLocaleDateString()}</p>
                <p>Period: {reportData.startDate ? 
                  `${new Date(reportData.startDate).toLocaleDateString()} - ${new Date(reportData.endDate).toLocaleDateString()}` : 
                  dateRange.replace('d', ' days').replace('y', ' year')}</p>
              </div>
            </div>
          </div>

          {/* Key Metrics Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              className="glass p-6 rounded-2xl border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Total Users</p>
                  <p className="text-2xl font-bold text-white">{reportData.summary?.users?.total || 0}</p>
                  <p className="text-grass-400 text-sm">+{reportData.summary?.users?.new || 0} new</p>
                </div>
                <FaUsers className="text-grass-400 text-3xl" />
              </div>
            </motion.div>

            <motion.div
              className="glass p-6 rounded-2xl border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Total Matches</p>
                  <p className="text-2xl font-bold text-white">{reportData.summary?.matches?.total || 0}</p>
                  <p className="text-blue-400 text-sm">+{reportData.summary?.matches?.new || 0} new</p>
                </div>
                <FaFutbol className="text-blue-400 text-3xl" />
              </div>
            </motion.div>

            <motion.div
              className="glass p-6 rounded-2xl border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Revenue</p>
                  <p className="text-2xl font-bold text-white">₹{reportData.summary?.payments?.totalRevenue || 0}</p>
                  <p className="text-green-400 text-sm">{reportData.summary?.payments?.total || 0} transactions</p>
                </div>
                <FaRupeeSign className="text-green-400 text-3xl" />
              </div>
            </motion.div>

            <motion.div
              className="glass p-6 rounded-2xl border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Success Rate</p>
                  <p className="text-2xl font-bold text-white">
                    {reportData.summary?.payments?.total > 0 
                      ? Math.round(((reportData.summary?.payments?.byStatus?.paid || 0) / reportData.summary.payments.total) * 100)
                      : 0}%
                  </p>
                  <p className="text-purple-400 text-sm">Payment success</p>
                </div>
                <FaChartLine className="text-purple-400 text-3xl" />
              </div>
            </motion.div>
          </div>

          {/* Detailed Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Breakdown */}
            <div className="glass p-6 rounded-2xl border border-white/20">
              <h4 className="text-lg font-bold text-white mb-4">User Analysis</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Total Users</span>
                  <span className="text-white font-medium">{reportData.summary?.users?.total || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Active Users</span>
                  <span className="text-white font-medium">{reportData.summary?.users?.active || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">New Users</span>
                  <span className="text-grass-400 font-medium">{reportData.summary?.users?.new || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Banned Users</span>
                  <span className="text-red-400 font-medium">{reportData.summary?.users?.banned || 0}</span>
                </div>
              </div>
            </div>

            {/* Match Breakdown */}
            <div className="glass p-6 rounded-2xl border border-white/20">
              <h4 className="text-lg font-bold text-white mb-4">Match Analysis</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Total Matches</span>
                  <span className="text-white font-medium">{reportData.summary?.matches?.total || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Completed</span>
                  <span className="text-blue-400 font-medium">{reportData.summary?.matches?.byStatus?.completed || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Active/Open</span>
                  <span className="text-grass-400 font-medium">{(reportData.summary?.matches?.byStatus?.open || 0) + (reportData.summary?.matches?.byStatus?.started || 0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70">Cancelled</span>
                  <span className="text-red-400 font-medium">{reportData.summary?.matches?.byStatus?.cancelled || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Methods Analysis */}
          {reportData.summary?.payments?.byMethod && (
            <div className="glass p-6 rounded-2xl border border-white/20">
              <h4 className="text-lg font-bold text-white mb-4">Payment Methods Analysis</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(reportData.summary.payments.byMethod).map(([method, data]) => (
                  <div key={method} className="bg-white/5 p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium capitalize">{method}</span>
                      <span className="text-grass-400 text-sm">{data.count} txns</span>
                    </div>
                    <div className="text-xl font-bold text-white">₹{data.amount}</div>
                    <div className="text-white/60 text-sm">
                      {data.count > 0 ? `₹${Math.round(data.amount / data.count)} avg` : '₹0 avg'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* System Health Indicators */}
          <div className="glass p-6 rounded-2xl border border-white/20">
            <h4 className="text-lg font-bold text-white mb-4">System Health</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-grass-400">
                  {reportData.summary?.payments?.total > 0 
                    ? Math.round(((reportData.summary?.payments?.byStatus?.paid || 0) / reportData.summary.payments.total) * 100)
                    : 100}%
                </div>
                <div className="text-white/70 text-sm">Payment Success Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {reportData.summary?.matches?.total > 0 
                    ? Math.round(((reportData.summary?.matches?.byStatus?.completed || 0) / reportData.summary.matches.total) * 100)
                    : 0}%
                </div>
                <div className="text-white/70 text-sm">Match Completion Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">
                  {reportData.summary?.users?.total > 0 
                    ? Math.round(((reportData.summary?.users?.active || 0) / reportData.summary.users.total) * 100)
                    : 0}%
                </div>
                <div className="text-white/70 text-sm">User Activity Rate</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminReports;
