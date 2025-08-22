import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaFutbol, 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaClock, 
  FaUsers, 
  FaRupeeSign,
  FaSave,
  FaArrowLeft,
  FaBolt,
  FaToggleOn,
  FaToggleOff
} from 'react-icons/fa';
import api from '../config/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const EditMatchPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [match, setMatch] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    address: '',
    date: '',
    time: '',
    duration: '90',
    maxPlayers: '22',
    costPerPlayer: '',
    paymentRequired: true,
    additionalNotes: ''
  });

  useEffect(() => {
    fetchMatchDetails();
  }, [id]);

  const fetchMatchDetails = async () => {
    try {
      setFetchLoading(true);
      const response = await api.get(`/matches/${id}`);
      
      if (response.data.success) {
        const matchData = response.data.data?.match;
        if (matchData) {
          // Check if current user is the organizer
          const isOrganizer = matchData.organizer?._id === userProfile?._id ||
                            matchData.organizer?.firebaseUid === currentUser?.uid ||
                            String(matchData.organizer) === String(userProfile?._id);
          
          if (!isOrganizer) {
            toast.error('You do not have permission to edit this match');
            navigate(`/match/${id}`);
            return;
          }

          setMatch(matchData);
          
          // Convert date/time for form inputs
          const matchDate = new Date(matchData.dateTime);
          const dateStr = matchDate.toISOString().split('T')[0];
          const timeStr = matchDate.toTimeString().split(' ')[0].substring(0, 5);
          
          setFormData({
            title: matchData.title || '',
            description: matchData.description || '',
            location: matchData.venue?.name || '',
            address: matchData.venue?.address || '',
            date: dateStr,
            time: timeStr,
            duration: String(matchData.duration || 90),
            maxPlayers: String(matchData.maxPlayers || 22),
            costPerPlayer: String(matchData.costPerPlayer || ''),
            paymentRequired: matchData.costPerPlayer > 0,
            additionalNotes: matchData.additionalNotes || ''
          });
        }
      } else {
        toast.error('Match not found');
        navigate('/matches');
      }
    } catch (error) {
      console.error('Fetch match details error:', error);
      toast.error('Failed to load match details');
      navigate('/matches');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Build update data
      const matchDateTime = new Date(`${formData.date}T${formData.time}`);
      
      const updateData = {
        title: formData.title,
        description: formData.description,
        venue: {
          name: formData.location,
          address: formData.address
        },
        dateTime: matchDateTime,
        maxPlayers: parseInt(formData.maxPlayers),
        duration: parseInt(formData.duration),
        additionalNotes: formData.additionalNotes
      };

      // Set turfType based on maxPlayers
      if (parseInt(formData.maxPlayers) <= 10) {
        updateData.turfType = '5v5';
      } else if (parseInt(formData.maxPlayers) <= 14) {
        updateData.turfType = '7v7';
      } else {
        updateData.turfType = 'full';
      }

      const response = await api.put(`/matches/${id}`, updateData);
      
      if (response.data.success) {
        toast.success('Match updated successfully!');
        navigate(`/match/${id}`);
      } else {
        toast.error('Failed to update match');
      }
    } catch (error) {
      console.error('Update match error:', error);
      toast.error(error.response?.data?.message || 'Failed to update match');
    } finally {
      setIsLoading(false);
    }
  };

  // Get today's date for min date validation
  const today = new Date().toISOString().split('T')[0];

  if (fetchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FaFutbol className="text-6xl text-white/30 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">Match not found</h3>
          <p className="text-white/60 mb-6">The match you're trying to edit doesn't exist.</p>
          <button 
            onClick={() => navigate('/matches')}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <FaArrowLeft />
            <span>Back to Matches</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center mb-6">
            <button
              onClick={() => navigate(-1)}
              className="glass p-3 rounded-xl border border-white/20 hover:border-grass-400/50 text-white hover:text-grass-400 transition-all mr-4"
            >
              <FaArrowLeft />
            </button>
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Edit Match ⚽
              </h1>
              <p className="text-white/70">
                Update your match details
              </p>
            </div>
          </div>
        </motion.div>

        {/* Edit Match Form */}
        <motion.form
          onSubmit={handleSubmit}
          className="glass p-8 rounded-2xl border border-white/20 space-y-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {/* Match Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                <FaFutbol className="inline mr-2" />
                Match Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Sunday Evening Football"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                <FaUsers className="inline mr-2" />
                Max Players *
              </label>
              <select
                name="maxPlayers"
                value={formData.maxPlayers}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              >
                <option value="10">10 Players (5v5)</option>
                <option value="14">14 Players (7v7)</option>
                <option value="22">22 Players (11v11)</option>
                <option value="16">16 Players (8v8)</option>
                <option value="18">18 Players (9v9)</option>
              </select>
            </div>
          </div>

          {/* Location Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                <FaMapMarkerAlt className="inline mr-2" />
                Venue Name *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g., Central Park Football Ground"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Address *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Full address with landmarks"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              />
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                <FaCalendarAlt className="inline mr-2" />
                Match Date *
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                min={today}
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                <FaClock className="inline mr-2" />
                Start Time *
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Duration (minutes)
              </label>
              <select
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300"
              >
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
                <option value="120">120 minutes</option>
              </select>
            </div>
          </div>

          {/* Pricing Info */}
          <div className="glass p-4 rounded-xl border border-grass-400/30 bg-grass-400/5">
            <div className="flex items-center mb-2">
              <FaRupeeSign className="text-grass-400 mr-2" />
              <h4 className="text-white font-semibold">Automatic Pricing</h4>
            </div>
            <p className="text-white/80 text-sm">
              Match cost is automatically calculated at ₹800 per hour and will be split equally among all players who joined when the match starts.
              Payment collection opens only after the match ends.
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Match Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the match, skill level, rules, etc..."
              rows={4}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300 resize-none"
            />
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Additional Notes
            </label>
            <textarea
              name="additionalNotes"
              value={formData.additionalNotes}
              onChange={handleInputChange}
              placeholder="Equipment needed, parking info, contact details, etc..."
              rows={3}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-grass-400 focus:border-transparent transition-all duration-300 resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="glass border border-white/20 hover:border-red-400/50 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:bg-red-500/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <FaSave />
                  <span>Update Match</span>
                </>
              )}
            </button>
          </div>
        </motion.form>

        {/* Match Status Warning */}
        {match && match.status !== 'open' && match.status !== 'draft' && (
          <motion.div
            className="mt-6 glass p-4 rounded-2xl border border-yellow-400/30 bg-yellow-400/5"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center mb-2">
              <FaBolt className="text-yellow-400 mr-2" />
              <h4 className="text-white font-semibold">Match Status: {match.status}</h4>
            </div>
            <p className="text-white/80 text-sm">
              {match.status === 'started' ? 
                'This match has already started. Some changes may not affect the ongoing match.' :
                'This match has a special status. Some changes may be restricted.'
              }
            </p>
          </motion.div>
        )}

        {/* Tips Section */}
        <motion.div
          className="mt-8 glass p-6 rounded-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h3 className="text-xl font-bold text-white mb-4">💡 Tips for Editing Matches</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white/70">
            <div>
              • Changes will be visible to all players immediately
              • Players will be notified of significant changes
              • Date/time changes require careful communication
            </div>
            <div>
              • Venue changes should be communicated early
              • Consider player availability when making changes
              • Major changes may require re-confirmation from players
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EditMatchPage;
