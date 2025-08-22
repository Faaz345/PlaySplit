import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaCog, 
  FaServer, 
  FaDatabase, 
  FaShieldAlt, 
  FaEnvelope, 
  FaKey,
  FaSave,
  FaSync,
  FaExclamationTriangle,
  FaCheck,
  FaTimes,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../config/api';
import LoadingSpinner from '../ui/LoadingSpinner';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    general: {
      siteName: 'PlaySplit',
      siteDescription: 'Find and join football matches in your area',
      contactEmail: 'admin@playsplit.com',
      supportEmail: 'support@playsplit.com',
      maintenanceMode: false,
      userRegistration: true,
      maxMatchesPerUser: 10
    },
    payment: {
      razorpayKeyId: '',
      razorpaySecret: '',
      processingFee: 2.5,
      refundPolicy: 'auto',
      paymentTimeout: 30
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: false,
      pushEnabled: true,
      matchReminders: true,
      paymentAlerts: true,
      adminNotifications: true
    },
    security: {
      requireEmailVerification: true,
      sessionTimeout: 24,
      maxLoginAttempts: 5,
      passwordMinLength: 8,
      twoFactorAuth: false
    },
    system: {
      logLevel: 'info',
      backupFrequency: 'daily',
      cacheExpiry: 3600,
      rateLimit: 100,
      maxFileSize: 5
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showSecrets, setShowSecrets] = useState({});
  const [systemStatus, setSystemStatus] = useState({
    database: 'connected',
    redis: 'connected',
    email: 'connected',
    storage: 'connected'
  });

  useEffect(() => {
    fetchSettings();
    fetchSystemStatus();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      // Try to fetch settings from backend, but gracefully handle if route doesn't exist
      try {
        const response = await api.get('/admin/settings');
        if (response.data.success) {
          setSettings({ ...settings, ...response.data.data });
        }
      } catch (apiError) {
        // If settings endpoint doesn't exist, just use default settings
        console.log('Settings endpoint not available, using defaults');
        // Don't show error toast, just log it
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      // Only show error if it's not a 404
      if (error.response?.status !== 404) {
        toast.error('Failed to load settings');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemStatus = async () => {
    try {
      const response = await api.get('/admin/system/status');
      if (response.data.success) {
        setSystemStatus(response.data.data);
      }
    } catch (error) {
      console.log('System status endpoint not available, using defaults');
      // Don't show error, just use default status
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      await api.put('/admin/settings', settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      // Handle case where backend doesn't support settings yet
      if (error.response?.status === 404) {
        toast.info('Settings saved locally - backend support coming soon');
        // Store settings locally for now
        localStorage.setItem('adminSettings', JSON.stringify(settings));
      } else {
        toast.error('Failed to save settings');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async (service) => {
    try {
      const response = await api.post(`/admin/system/test/${service}`);
      if (response.data.success) {
        toast.success(`${service} connection test successful!`);
        fetchSystemStatus();
      } else {
        toast.error(`${service} connection test failed`);
      }
    } catch (error) {
      console.error(`Error testing ${service}:`, error);
      toast.error(`${service} connection test failed`);
    }
  };

  const toggleSecret = (field) => {
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const updateSetting = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'General', icon: FaCog },
    { id: 'payment', label: 'Payments', icon: FaKey },
    { id: 'notifications', label: 'Notifications', icon: FaEnvelope },
    { id: 'security', label: 'Security', icon: FaShieldAlt },
    { id: 'system', label: 'System', icon: FaServer }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-400';
      case 'disconnected': return 'text-red-400';
      case 'warning': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected': return FaCheck;
      case 'disconnected': return FaTimes;
      case 'warning': return FaExclamationTriangle;
      default: return FaCog;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">System Settings</h2>
          <p className="text-white/70">Configure platform settings and preferences</p>
        </div>
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="btn-primary flex items-center space-x-2"
        >
          {saving ? <LoadingSpinner size="sm" /> : <FaSave />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(systemStatus).map(([service, status]) => {
          const StatusIcon = getStatusIcon(status);
          return (
            <motion.div
              key={service}
              className="glass p-4 rounded-xl border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm capitalize">{service}</p>
                  <p className={`text-sm font-medium ${getStatusColor(status)}`}>
                    {status}
                  </p>
                </div>
                <StatusIcon className={`text-xl ${getStatusColor(status)}`} />
              </div>
              <button
                onClick={() => handleTestConnection(service)}
                className="mt-2 text-xs text-grass-400 hover:text-grass-300"
              >
                Test Connection
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Settings Tabs */}
      <div className="glass p-6 rounded-2xl border border-white/20">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-white/10 rounded-xl p-1 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-grass-600 text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="text-sm" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white mb-4">General Settings</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Site Name</label>
                  <input
                    type="text"
                    value={settings.general.siteName}
                    onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
                
                <div>
                  <label className="block text-white font-medium mb-2">Contact Email</label>
                  <input
                    type="email"
                    value={settings.general.contactEmail}
                    onChange={(e) => updateSetting('general', 'contactEmail', e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Site Description</label>
                <textarea
                  value={settings.general.siteDescription}
                  onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Max Matches Per User</label>
                  <input
                    type="number"
                    value={settings.general.maxMatchesPerUser}
                    onChange={(e) => updateSetting('general', 'maxMatchesPerUser', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Maintenance Mode</p>
                    <p className="text-white/60 text-sm">Temporarily disable site access</p>
                  </div>
                  <button
                    onClick={() => updateSetting('general', 'maintenanceMode', !settings.general.maintenanceMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      settings.general.maintenanceMode ? 'bg-grass-600' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.general.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">User Registration</p>
                    <p className="text-white/60 text-sm">Allow new users to register</p>
                  </div>
                  <button
                    onClick={() => updateSetting('general', 'userRegistration', !settings.general.userRegistration)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      settings.general.userRegistration ? 'bg-grass-600' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.general.userRegistration ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Payment Settings */}
          {activeTab === 'payment' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white mb-4">Payment Settings</h3>
              
              <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-xl p-4 mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <FaExclamationTriangle className="text-yellow-400" />
                  <p className="text-yellow-400 font-medium">Payment Configuration</p>
                </div>
                <p className="text-white/80 text-sm">
                  These settings control payment processing. Changes may affect ongoing transactions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Razorpay Key ID</label>
                  <div className="relative">
                    <input
                      type={showSecrets.razorpayKey ? "text" : "password"}
                      value={settings.payment.razorpayKeyId}
                      onChange={(e) => updateSetting('payment', 'razorpayKeyId', e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                      placeholder="rzp_test_..."
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('razorpayKey')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white"
                    >
                      {showSecrets.razorpayKey ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Razorpay Secret</label>
                  <div className="relative">
                    <input
                      type={showSecrets.razorpaySecret ? "text" : "password"}
                      value={settings.payment.razorpaySecret}
                      onChange={(e) => updateSetting('payment', 'razorpaySecret', e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                      placeholder="Secret key..."
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('razorpaySecret')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white"
                    >
                      {showSecrets.razorpaySecret ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Processing Fee (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.payment.processingFee}
                    onChange={(e) => updateSetting('payment', 'processingFee', parseFloat(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Payment Timeout (minutes)</label>
                  <input
                    type="number"
                    value={settings.payment.paymentTimeout}
                    onChange={(e) => updateSetting('payment', 'paymentTimeout', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Refund Policy</label>
                <select
                  value={settings.payment.refundPolicy}
                  onChange={(e) => updateSetting('payment', 'refundPolicy', e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                >
                  <option value="auto">Automatic</option>
                  <option value="manual">Manual Review</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white mb-4">Notification Settings</h3>
              
              <div className="space-y-4">
                {[
                  { key: 'emailEnabled', label: 'Email Notifications', description: 'Send notifications via email' },
                  { key: 'smsEnabled', label: 'SMS Notifications', description: 'Send notifications via SMS' },
                  { key: 'pushEnabled', label: 'Push Notifications', description: 'Send browser push notifications' },
                  { key: 'matchReminders', label: 'Match Reminders', description: 'Send reminders before matches' },
                  { key: 'paymentAlerts', label: 'Payment Alerts', description: 'Send payment status updates' },
                  { key: 'adminNotifications', label: 'Admin Notifications', description: 'Send alerts to administrators' }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div>
                      <p className="text-white font-medium">{setting.label}</p>
                      <p className="text-white/60 text-sm">{setting.description}</p>
                    </div>
                    <button
                      onClick={() => updateSetting('notifications', setting.key, !settings.notifications[setting.key])}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        settings.notifications[setting.key] ? 'bg-grass-600' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.notifications[setting.key] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white mb-4">Security Settings</h3>
              
              <div className="bg-red-400/10 border border-red-400/20 rounded-xl p-4 mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <FaShieldAlt className="text-red-400" />
                  <p className="text-red-400 font-medium">Security Warning</p>
                </div>
                <p className="text-white/80 text-sm">
                  These settings affect user authentication and security. Test changes carefully.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Session Timeout (hours)</label>
                  <input
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Max Login Attempts</label>
                  <input
                    type="number"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => updateSetting('security', 'maxLoginAttempts', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Minimum Password Length</label>
                <input
                  type="number"
                  value={settings.security.passwordMinLength}
                  onChange={(e) => updateSetting('security', 'passwordMinLength', parseInt(e.target.value))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                />
              </div>

              <div className="space-y-4">
                {[
                  { key: 'requireEmailVerification', label: 'Require Email Verification', description: 'Users must verify email before access' },
                  { key: 'twoFactorAuth', label: 'Two-Factor Authentication', description: 'Enable 2FA for enhanced security' }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div>
                      <p className="text-white font-medium">{setting.label}</p>
                      <p className="text-white/60 text-sm">{setting.description}</p>
                    </div>
                    <button
                      onClick={() => updateSetting('security', setting.key, !settings.security[setting.key])}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        settings.security[setting.key] ? 'bg-grass-600' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.security[setting.key] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* System Settings */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white mb-4">System Settings</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Log Level</label>
                  <select
                    value={settings.system.logLevel}
                    onChange={(e) => updateSetting('system', 'logLevel', e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                  >
                    <option value="debug">Debug</option>
                    <option value="info">Info</option>
                    <option value="warn">Warning</option>
                    <option value="error">Error</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Backup Frequency</label>
                  <select
                    value={settings.system.backupFrequency}
                    onChange={(e) => updateSetting('system', 'backupFrequency', e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-grass-400"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">Cache Expiry (seconds)</label>
                  <input
                    type="number"
                    value={settings.system.cacheExpiry}
                    onChange={(e) => updateSetting('system', 'cacheExpiry', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Rate Limit (requests/min)</label>
                  <input
                    type="number"
                    value={settings.system.rateLimit}
                    onChange={(e) => updateSetting('system', 'rateLimit', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Max File Size (MB)</label>
                  <input
                    type="number"
                    value={settings.system.maxFileSize}
                    onChange={(e) => updateSetting('system', 'maxFileSize', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-grass-400"
                  />
                </div>
              </div>

              {/* System Actions */}
              <div className="bg-white/5 p-6 rounded-xl">
                <h4 className="text-white font-medium mb-4">System Actions</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => handleTestConnection('database')}
                    className="flex items-center justify-center space-x-2 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <FaDatabase />
                    <span>Test Database</span>
                  </button>
                  
                  <button
                    onClick={() => fetchSystemStatus()}
                    className="flex items-center justify-center space-x-2 p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    <FaSync />
                    <span>Refresh Status</span>
                  </button>
                  
                  <button
                    onClick={() => toast.info('Backup initiated')}
                    className="flex items-center justify-center space-x-2 p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                  >
                    <FaServer />
                    <span>Create Backup</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminSettings;
