const express = require('express');
const mongoose = require('mongoose');
const { body, param, query, validationResult } = require('express-validator');
const router = express.Router();

const User = require('../models/User');
const Match = require('../models/Match');
const Payment = require('../models/Payment');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// All routes require admin authentication
router.use(authenticateToken, requireAdmin);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get admin dashboard statistics
 * @access  Private (Admin only)
 */
router.get('/dashboard', asyncHandler(async (req, res) => {
  const { timeframe = '30d' } = req.query;
  
  // Calculate date range
  const now = new Date();
  let startDate;
  
  switch (timeframe) {
    case '7d':
      startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      break;
    case '30d':
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      break;
    case '90d':
      startDate = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
      break;
    default:
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  }

  // Get statistics
  const [
    totalUsers,
    totalMatches,
    activeMatches,
    completedMatches,
    totalRevenue,
    recentMatches,
    recentUsers,
    paymentStats
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Match.countDocuments(),
    Match.countDocuments({ 
      status: { $in: ['open', 'started'] },
      dateTime: { $gte: now }
    }),
    Match.countDocuments({ 
      status: 'completed',
      createdAt: { $gte: startDate }
    }),
    Payment.aggregate([
      {
        $match: {
          status: 'paid',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]),
    Match.find()
      .populate('organizer', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
    User.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(5),
    Payment.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      }
    ])
  ]);

  const dashboardStats = {
    users: {
      total: totalUsers,
      new: recentUsers.length
    },
    matches: {
      total: totalMatches,
      active: activeMatches,
      completed: completedMatches
    },
    revenue: {
      total: totalRevenue[0]?.total || 0,
      period: timeframe
    },
    payments: paymentStats.reduce((acc, stat) => {
      acc[stat._id] = {
        count: stat.count,
        amount: stat.amount
      };
      return acc;
    }, {}),
    recent: {
      matches: recentMatches,
      users: recentUsers
    }
  };

  res.json({
    success: true,
    data: { dashboard: dashboardStats }
  });
}));

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with pagination and filtering
 * @access  Private (Admin only)
 */
router.get('/users', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isLength({ min: 1 }),
  query('status').optional().isIn(['active', 'inactive'])
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { search, status } = req.query;

  // Build filter
  const filter = {};
  
  if (status) {
    filter.isActive = status === 'active';
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        hasNext: skip + limit < total,
        hasPrev: page > 1
      }
    }
  });
}));

/**
 * @route   PUT /api/admin/users/:userId
 * @desc    Update user (role, status, ban, etc.)
 * @access  Private (Admin only)
 */
router.put('/users/:userId', [
  param('userId').isMongoId().withMessage('Valid user ID is required'),
  body('role').optional().isIn(['player', 'admin']),
  body('isActive').optional().isBoolean(),
  body('isBanned').optional().isBoolean(),
  body('banReason').optional().isLength({ max: 500 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { userId } = req.params;
  const updates = req.body;

  // If banning user, add ban details
  if (updates.isBanned === true) {
    updates['ban.isBanned'] = true;
    updates['ban.bannedAt'] = new Date();
    updates['ban.bannedBy'] = req.user._id;
    updates['ban.reason'] = updates.banReason || 'No reason provided';
    updates.isActive = false;
    delete updates.banReason;
  } else if (updates.isBanned === false) {
    updates['ban.isBanned'] = false;
    updates['ban.unbannedAt'] = new Date();
    updates['ban.unbannedBy'] = req.user._id;
    updates.isActive = true;
  }

  delete updates.isBanned; // Remove helper field

  const user = await User.findByIdAndUpdate(
    userId,
    updates,
    { new: true, runValidators: true }
  ).select('-__v');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    message: 'User updated successfully',
    data: { user }
  });
}));

/**
 * @route   DELETE /api/admin/users/:userId
 * @desc    Delete user account (with cleanup)
 * @access  Private (Admin only)
 */
router.delete('/users/:userId', [
  param('userId').isMongoId().withMessage('Valid user ID is required')
], asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { transferMatches = false, newOrganizerId } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Check if user has active matches as organizer
  const activeMatches = await Match.find({
    organizer: userId,
    status: { $in: ['open', 'started'] }
  });

  if (activeMatches.length > 0 && !transferMatches) {
    return res.status(400).json({
      success: false,
      message: `User has ${activeMatches.length} active matches. Cancel them first or transfer ownership.`,
      data: { activeMatchCount: activeMatches.length }
    });
  }

  // Transfer matches if requested
  if (transferMatches && newOrganizerId) {
    await Match.updateMany(
      { organizer: userId },
      { organizer: newOrganizerId }
    );
  }

  // Cleanup user data
  await Promise.all([
    // Remove user from all matches
    Match.updateMany(
      { 'players.user': userId },
      { $pull: { players: { user: userId } } }
    ),
    // Update payments
    Payment.updateMany(
      { user: userId },
      { 
        status: 'cancelled',
        'metadata.userDeleted': true,
        'metadata.deletedAt': new Date()
      }
    ),
    // Delete the user
    User.findByIdAndDelete(userId)
  ]);

  res.json({
    success: true,
    message: 'User deleted successfully with data cleanup',
    data: {
      transferredMatches: transferMatches,
      activeMatchesCount: activeMatches.length
    }
  });
}));

/**
 * @route   GET /api/admin/users/:userId/activity
 * @desc    Get detailed user activity
 * @access  Private (Admin only)
 */
router.get('/users/:userId/activity', [
  param('userId').isMongoId().withMessage('Valid user ID is required')
], asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const [matchesOrganized, matchesJoined, payments, activityStats] = await Promise.all([
    Match.find({ organizer: userId })
      .select('title status dateTime totalCost players')
      .sort({ createdAt: -1 })
      .limit(10),
    Match.find({ 'players.user': userId })
      .select('title status dateTime organizer players')
      .populate('organizer', 'name')
      .sort({ 'players.joinedAt': -1 })
      .limit(10),
    Payment.find({ user: userId })
      .select('amount status method createdAt match')
      .populate('match', 'title')
      .sort({ createdAt: -1 })
      .limit(10),
    {
      totalMatchesOrganized: await Match.countDocuments({ organizer: userId }),
      totalMatchesJoined: await Match.countDocuments({ 'players.user': userId }),
      totalPaid: await Payment.aggregate([
        { $match: { user: userId, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      joinedThisMonth: await Match.countDocuments({
        'players.user': userId,
        'players.joinedAt': { $gte: new Date(new Date().setDate(1)) }
      })
    }
  ]);

  res.json({
    success: true,
    data: {
      user: user,
      activity: {
        matchesOrganized,
        matchesJoined,
        payments,
        stats: {
          ...activityStats,
          totalPaid: activityStats.totalPaid[0]?.total || 0
        }
      }
    }
  });
}));

/**
 * @route   POST /api/admin/users/bulk-actions
 * @desc    Perform bulk operations on users
 * @access  Private (Admin only)
 */
router.post('/users/bulk-actions', [
  body('action').isIn(['activate', 'deactivate', 'ban', 'unban', 'change-role']).withMessage('Valid action required'),
  body('userIds').isArray({ min: 1 }).withMessage('At least one user ID required'),
  body('userIds.*').isMongoId().withMessage('Valid user IDs required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { action, userIds, role, reason } = req.body;
  const results = { success: [], failed: [] };

  for (const userId of userIds) {
    try {
      const updateData = {};
      
      switch (action) {
        case 'activate':
          updateData.isActive = true;
          updateData['ban.isBanned'] = false;
          break;
        case 'deactivate':
          updateData.isActive = false;
          break;
        case 'ban':
          updateData['ban.isBanned'] = true;
          updateData['ban.bannedAt'] = new Date();
          updateData['ban.bannedBy'] = req.user._id;
          updateData['ban.reason'] = reason || 'Bulk ban action';
          updateData.isActive = false;
          break;
        case 'unban':
          updateData['ban.isBanned'] = false;
          updateData['ban.unbannedAt'] = new Date();
          updateData['ban.unbannedBy'] = req.user._id;
          updateData.isActive = true;
          break;
        case 'change-role':
          if (role) updateData.role = role;
          break;
      }

      await User.findByIdAndUpdate(userId, updateData);
      results.success.push(userId);
    } catch (error) {
      results.failed.push({ userId, error: error.message });
    }
  }

  res.json({
    success: true,
    message: `Bulk action completed. ${results.success.length} successful, ${results.failed.length} failed.`,
    data: results
  });
}));

/**
 * @route   GET /api/admin/matches
 * @desc    Get all matches with filtering
 * @access  Private (Admin only)
 */
router.get('/matches', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['draft', 'open', 'started', 'completed', 'cancelled']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { status, dateFrom, dateTo } = req.query;

  // Build filter
  const filter = {};
  
  if (status) {
    filter.status = status;
  }

  if (dateFrom || dateTo) {
    filter.dateTime = {};
    if (dateFrom) filter.dateTime.$gte = new Date(dateFrom);
    if (dateTo) filter.dateTime.$lte = new Date(dateTo);
  }

  const [matches, total] = await Promise.all([
    Match.find(filter)
      .populate('organizer', 'name email')
      .sort({ dateTime: -1 })
      .skip(skip)
      .limit(limit),
    Match.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      matches,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalMatches: total,
        hasNext: skip + limit < total,
        hasPrev: page > 1
      }
    }
  });
}));

/**
 * @route   DELETE /api/admin/matches/:matchId
 * @desc    Force delete/cancel match with proper cleanup
 * @access  Private (Admin only)
 */
router.delete('/matches/:matchId', [
  param('matchId').notEmpty().withMessage('Match ID is required')
], asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { action = 'cancel', reason } = req.body;

  // Try to find match by both matchId and _id for flexibility
  let match;
  if (matchId.length === 8 && matchId.match(/^[A-Z0-9]+$/)) {
    // Looks like a matchId format
    match = await Match.findOne({ matchId }).populate('players.user', 'name email');
  } else if (mongoose.Types.ObjectId.isValid(matchId)) {
    // Looks like MongoDB ObjectId
    match = await Match.findById(matchId).populate('players.user', 'name email');
  } else {
    // Try both just in case
    match = await Match.findOne({ 
      $or: [{ matchId }, { _id: matchId }] 
    }).populate('players.user', 'name email');
  }
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  if (action === 'delete') {
    // Complete deletion with cleanup
    await Promise.all([
      // Delete related payments
      Payment.deleteMany({ match: match._id }),
      // Delete the match
      Match.findByIdAndDelete(match._id)
    ]);

    // Notify players
    const io = req.app.get('io');
    io.to(`match-${match.matchId}`).emit('matchDeleted', {
      matchId: match.matchId,
      message: 'This match has been deleted by admin.',
      reason: reason || 'Administrative action'
    });

    res.json({
      success: true,
      message: 'Match deleted permanently with all associated data'
    });
  } else if (action === 'cancel') {
    match.status = 'cancelled';
    await match.save();

    // Notify players
    const io = req.app.get('io');
    io.to(`match-${match.matchId}`).emit('matchCancelled', {
      matchId: match.matchId,
      message: 'This match has been cancelled by admin.',
      reason: reason || 'Administrative action'
    });

    res.json({
      success: true,
      message: 'Match cancelled successfully'
    });
  } else {
    return res.status(400).json({
      success: false,
      message: 'Invalid action. Supported actions: cancel, delete'
    });
  }
}));

/**
 * @route   PUT /api/admin/matches/:matchId
 * @desc    Edit match details (admin override)
 * @access  Private (Admin only)
 */
router.put('/matches/:matchId', [
  param('matchId').notEmpty().withMessage('Match ID is required'),
  body('title').optional().isLength({ min: 3, max: 100 }),
  body('description').optional().isLength({ max: 500 }),
  body('dateTime').optional().isISO8601(),
  body('duration').optional().isInt({ min: 30, max: 300 }),
  body('maxPlayers').optional().isInt({ min: 6, max: 22 }),
  body('totalCost').optional().isNumeric({ min: 0 }),
  body('status').optional().isIn(['draft', 'open', 'started', 'completed', 'cancelled'])
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { matchId } = req.params;
  const updates = req.body;

  // Try to find match by both matchId and _id for flexibility
  let match;
  if (matchId.length === 8 && matchId.match(/^[A-Z0-9]+$/)) {
    // Looks like a matchId format
    match = await Match.findOne({ matchId });
  } else if (mongoose.Types.ObjectId.isValid(matchId)) {
    // Looks like MongoDB ObjectId
    match = await Match.findById(matchId);
  } else {
    // Try both just in case
    match = await Match.findOne({ 
      $or: [{ matchId }, { _id: matchId }] 
    });
  }
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  // Update match fields
  Object.keys(updates).forEach(key => {
    if (key === 'venue') {
      match.venue = { ...match.venue.toObject(), ...updates.venue };
    } else {
      match[key] = updates[key];
    }
  });

  await match.save();

  // Notify players of changes
  const io = req.app.get('io');
  io.to(`match-${match.matchId}`).emit('matchUpdated', {
    matchId: match.matchId,
    message: 'Match details have been updated by admin',
    updates: Object.keys(updates)
  });

  res.json({
    success: true,
    message: 'Match updated successfully',
    data: { match }
  });
}));

/**
 * @route   POST /api/admin/matches/:matchId/force-complete
 * @desc    Force complete a match (admin override)
 * @access  Private (Admin only)
 */
router.post('/matches/:matchId/force-complete', [
  param('matchId').notEmpty().withMessage('Match ID is required'),
  body('reason').optional().isLength({ max: 500 }),
  body('finalCost').optional().isNumeric({ min: 0 }),
  body('actualPlayers').optional().isInt({ min: 1 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { matchId } = req.params;
  const { reason, finalCost, actualPlayers } = req.body;

  // Try to find match by both matchId and _id for flexibility
  let match;
  if (matchId.length === 8 && matchId.match(/^[A-Z0-9]+$/)) {
    // Looks like a matchId format
    match = await Match.findOne({ matchId }).populate('players.user', 'name email');
  } else if (mongoose.Types.ObjectId.isValid(matchId)) {
    // Looks like MongoDB ObjectId
    match = await Match.findById(matchId).populate('players.user', 'name email');
  } else {
    // Try both just in case
    match = await Match.findOne({ 
      $or: [{ matchId }, { _id: matchId }] 
    }).populate('players.user', 'name email');
  }
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  // Force completion regardless of current status
  match.status = 'completed';
  match.completedAt = new Date();
  match.adminCompleted = {
    completedBy: req.user._id,
    reason: reason || 'Force completed by admin',
    originalStatus: match.status
  };

  // Update costs if provided
  if (finalCost !== undefined) {
    match.totalCost = finalCost;
    const playerCount = actualPlayers || match.players.filter(p => p.status === 'joined').length;
    if (playerCount > 0) {
      match.costPerPlayer = Math.ceil(finalCost / playerCount);
      
      // Update player payment amounts
      match.players.forEach(player => {
        if (player.status === 'joined' && player.paymentStatus !== 'paid') {
          player.amountToPay = match.costPerPlayer;
          player.paymentStatus = 'pending';
        }
      });
    }
  }

  await match.save();

  // Update player stats
  const playerIds = match.players
    .filter(p => p.status === 'joined')
    .map(p => p.user);
    
  await User.updateMany(
    { _id: { $in: playerIds } },
    { $inc: { 'stats.matchesPlayed': 1 } }
  );

  // Notify players
  const io = req.app.get('io');
  io.to(`match-${match.matchId}`).emit('matchForceCompleted', {
    matchId: match.matchId,
    message: 'This match has been completed by admin.',
    reason: reason || 'Administrative completion'
  });

  res.json({
    success: true,
    message: 'Match force completed successfully',
    data: { match }
  });
}));

/**
 * @route   POST /api/admin/matches/bulk-actions
 * @desc    Perform bulk operations on matches
 * @access  Private (Admin only)
 */
router.post('/matches/bulk-actions', [
  body('action').isIn(['cancel', 'delete', 'complete', 'change-status']).withMessage('Valid action required'),
  body('matchIds').isArray({ min: 1 }).withMessage('At least one match ID required'),
  body('reason').optional().isLength({ max: 500 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { action, matchIds, reason, newStatus } = req.body;
  const results = { success: [], failed: [] };

  for (const matchId of matchIds) {
    try {
      const match = await Match.findOne({ matchId });
      if (!match) {
        results.failed.push({ matchId, error: 'Match not found' });
        continue;
      }

      switch (action) {
        case 'cancel':
          match.status = 'cancelled';
          break;
        case 'delete':
          await Payment.deleteMany({ match: match._id });
          await Match.findByIdAndDelete(match._id);
          results.success.push(matchId);
          continue;
        case 'complete':
          match.status = 'completed';
          match.adminCompleted = {
            completedBy: req.user._id,
            reason: reason || 'Bulk completion by admin'
          };
          break;
        case 'change-status':
          if (newStatus) {
            match.status = newStatus;
          }
          break;
      }

      if (action !== 'delete') {
        await match.save();
      }
      results.success.push(matchId);
    } catch (error) {
      results.failed.push({ matchId, error: error.message });
    }
  }

  res.json({
    success: true,
    message: `Bulk action completed. ${results.success.length} successful, ${results.failed.length} failed.`,
    data: results
  });
}));

/**
 * @route   POST /api/admin/matches/:matchId/players
 * @desc    Add player to match (admin override)
 * @access  Private (Admin only)
 */
router.post('/matches/:matchId/players', [
  param('matchId').notEmpty().withMessage('Match ID is required'),
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('amount').optional().isNumeric({ min: 0 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { matchId } = req.params;
  const { userId, amount } = req.body;

  const match = await Match.findOne({ matchId });
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  try {
    match.addPlayer(userId, amount);
    await match.save();

    // Notify match room
    const io = req.app.get('io');
    io.to(`match-${match.matchId}`).emit('playerAdded', {
      matchId: match.matchId,
      playerName: user.name,
      joinedCount: match.joinedPlayers.length
    });

    res.json({
      success: true,
      message: 'Player added to match successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

/**
 * @route   DELETE /api/admin/matches/:matchId/players/:userId
 * @desc    Remove player from match (admin override)
 * @access  Private (Admin only)
 */
router.delete('/matches/:matchId/players/:userId', [
  param('matchId').notEmpty().withMessage('Match ID is required'),
  param('userId').isMongoId().withMessage('Valid user ID is required')
], asyncHandler(async (req, res) => {
  const { matchId, userId } = req.params;
  const { refund = false } = req.body;

  const match = await Match.findOne({ matchId });
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  try {
    const removedPlayer = match.removePlayer(userId);
    await match.save();

    // Handle refund if requested
    if (refund && removedPlayer.paymentStatus === 'paid') {
      // Mark payment for refund
      await Payment.findOneAndUpdate(
        { match: match._id, user: userId, status: 'paid' },
        { 
          status: 'refunded',
          'metadata.refundReason': 'Admin removed player',
          'metadata.refundedBy': req.user._id,
          'metadata.refundedAt': new Date()
        }
      );
    }

    // Notify match room
    const io = req.app.get('io');
    io.to(`match-${match.matchId}`).emit('playerRemoved', {
      matchId: match.matchId,
      playerName: user.name,
      joinedCount: match.joinedPlayers.length,
      refunded: refund
    });

    res.json({
      success: true,
      message: `Player removed successfully${refund ? ' with refund' : ''}`,
      data: { refunded: refund }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

/**
 * @route   POST /api/admin/matches/bulk-actions
 * @desc    Perform bulk operations on matches
 * @access  Private (Admin only)
 */
router.post('/matches/bulk-actions', [
  body('action').isIn(['cancel', 'delete', 'update-status']).withMessage('Valid action required'),
  body('matchIds').isArray({ min: 1 }).withMessage('At least one match ID required'),
  body('matchIds.*').notEmpty().withMessage('Valid match IDs required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { action, matchIds, status, reason } = req.body;
  const results = { success: [], failed: [] };

  for (const matchId of matchIds) {
    try {
      const match = await Match.findOne({ matchId });
      if (!match) {
        results.failed.push({ matchId, error: 'Match not found' });
        continue;
      }

      if (action === 'cancel') {
        match.status = 'cancelled';
        await match.save();
      } else if (action === 'delete') {
        await Promise.all([
          Payment.deleteMany({ match: match._id }),
          Match.findByIdAndDelete(match._id)
        ]);
      } else if (action === 'update-status' && status) {
        match.status = status;
        await match.save();
      }

      // Notify players
      const io = req.app.get('io');
      io.to(`match-${matchId}`).emit('bulkMatchAction', {
        matchId,
        action,
        reason: reason || 'Administrative bulk action'
      });

      results.success.push(matchId);
    } catch (error) {
      results.failed.push({ matchId, error: error.message });
    }
  }

  res.json({
    success: true,
    message: `Bulk action completed. ${results.success.length} successful, ${results.failed.length} failed.`,
    data: results
  });
}));

/**
 * @route   GET /api/admin/payments
 * @desc    Get all payments with filtering
 * @access  Private (Admin only)
 */
router.get('/payments', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['created', 'paid', 'failed', 'refunded']),
  query('method').optional().isIn(['upi', 'card', 'cash', 'wallet']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { status, method, dateFrom, dateTo } = req.query;

  // Build filter
  const filter = {};
  
  if (status) filter.status = status;
  if (method) filter.method = method;

  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('user', 'name email')
      .populate('match', 'title matchId dateTime')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      payments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPayments: total,
        hasNext: skip + limit < total,
        hasPrev: page > 1
      }
    }
  });
}));

/**
 * @route   POST /api/admin/payments/:paymentId/refund
 * @desc    Process payment refund
 * @access  Private (Admin only)
 */
router.post('/payments/:paymentId/refund', [
  param('paymentId').isMongoId().withMessage('Valid payment ID is required'),
  body('reason').isLength({ min: 5, max: 500 }).withMessage('Refund reason is required'),
  body('amount').optional().isNumeric({ min: 0 }),
  body('partial').optional().isBoolean()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { paymentId } = req.params;
  const { reason, amount, partial = false } = req.body;

  const payment = await Payment.findById(paymentId).populate('user', 'name email').populate('match', 'title matchId');
  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found'
    });
  }

  if (payment.status !== 'paid') {
    return res.status(400).json({
      success: false,
      message: 'Only paid payments can be refunded'
    });
  }

  const refundAmount = partial ? (amount || payment.amount / 2) : payment.amount;
  
  if (refundAmount > payment.amount) {
    return res.status(400).json({
      success: false,
      message: 'Refund amount cannot exceed paid amount'
    });
  }

  // Update payment status
  payment.status = partial ? 'partially_refunded' : 'refunded';
  payment.metadata = payment.metadata || {};
  payment.metadata.refundAmount = refundAmount;
  payment.metadata.refundReason = reason;
  payment.metadata.refundedBy = req.user._id;
  payment.metadata.refundedAt = new Date();
  payment.metadata.partialRefund = partial;
  
  await payment.save();

  // Update match player payment status
  if (payment.match) {
    await Match.updateOne(
      { 
        _id: payment.match._id,
        'players.user': payment.user._id
      },
      {
        $set: {
          'players.$.paymentStatus': partial ? 'partial_refund' : 'refunded',
          'players.$.paidAmount': partial ? (payment.amount - refundAmount) : 0
        }
      }
    );
  }

  res.json({
    success: true,
    message: `Payment ${partial ? 'partially ' : ''}refunded successfully`,
    data: {
      payment: payment,
      refundAmount,
      originalAmount: payment.amount
    }
  });
}));

/**
 * @route   PUT /api/admin/payments/:paymentId
 * @desc    Update payment details (admin override)
 * @access  Private (Admin only)
 */
router.put('/payments/:paymentId', [
  param('paymentId').isMongoId().withMessage('Valid payment ID is required'),
  body('status').optional().isIn(['created', 'paid', 'failed', 'refunded', 'disputed']),
  body('amount').optional().isNumeric({ min: 0 }),
  body('method').optional().isIn(['upi', 'card', 'cash', 'wallet']),
  body('adminNotes').optional().isLength({ max: 1000 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { paymentId } = req.params;
  const updates = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found'
    });
  }

  // Add admin metadata
  if (!payment.metadata) payment.metadata = {};
  payment.metadata.adminModified = true;
  payment.metadata.adminModifiedBy = req.user._id;
  payment.metadata.adminModifiedAt = new Date();
  
  if (updates.adminNotes) {
    payment.metadata.adminNotes = updates.adminNotes;
  }

  // Update payment
  Object.keys(updates).forEach(key => {
    if (key !== 'adminNotes') {
      payment[key] = updates[key];
    }
  });

  await payment.save();

  res.json({
    success: true,
    message: 'Payment updated successfully',
    data: { payment }
  });
}));

/**
 * @route   POST /api/admin/payments/bulk-refund
 * @desc    Process bulk payment refunds
 * @access  Private (Admin only)
 */
router.post('/payments/bulk-refund', [
  body('paymentIds').isArray({ min: 1 }).withMessage('At least one payment ID required'),
  body('paymentIds.*').isMongoId().withMessage('Valid payment IDs required'),
  body('reason').isLength({ min: 5, max: 500 }).withMessage('Refund reason is required'),
  body('partial').optional().isBoolean()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { paymentIds, reason, partial = false } = req.body;
  const results = { success: [], failed: [] };
  let totalRefunded = 0;

  for (const paymentId of paymentIds) {
    try {
      const payment = await Payment.findById(paymentId);
      if (!payment || payment.status !== 'paid') {
        results.failed.push({ paymentId, error: 'Payment not found or not paid' });
        continue;
      }

      const refundAmount = partial ? payment.amount / 2 : payment.amount;
      
      payment.status = partial ? 'partially_refunded' : 'refunded';
      payment.metadata = payment.metadata || {};
      payment.metadata.refundAmount = refundAmount;
      payment.metadata.refundReason = reason;
      payment.metadata.refundedBy = req.user._id;
      payment.metadata.refundedAt = new Date();
      payment.metadata.bulkRefund = true;
      
      await payment.save();
      
      results.success.push({ paymentId, refundAmount });
      totalRefunded += refundAmount;
    } catch (error) {
      results.failed.push({ paymentId, error: error.message });
    }
  }

  res.json({
    success: true,
    message: `Bulk refund completed. ${results.success.length} successful, ${results.failed.length} failed.`,
    data: {
      results,
      totalRefunded,
      totalProcessed: paymentIds.length
    }
  });
}));

/**
 * @route   GET /api/admin/analytics
 * @desc    Get detailed analytics
 * @access  Private (Admin only)
 */
router.get('/analytics', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;
  
  // Calculate date range
  const now = new Date();
  let startDate;
  
  switch (period) {
    case '7d':
      startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      break;
    case '30d':
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      break;
    case '90d':
      startDate = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
      break;
    case '1y':
      startDate = new Date(now.getTime() - (365 * 24 * 60 * 60 * 1000));
      break;
    default:
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  }

  const [
    revenueByDay,
    matchesByStatus,
    paymentsByMethod,
    topOrganizers,
    userGrowth
  ] = await Promise.all([
    Payment.aggregate([
      {
        $match: {
          status: 'paid',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt"
            }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    Match.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]),
    Payment.aggregate([
      {
        $match: {
          status: 'paid',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$method',
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      }
    ]),
    Match.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$organizer',
          matchCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalCost' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'organizer'
        }
      },
      { $unwind: '$organizer' },
      { $sort: { matchCount: -1 } },
      { $limit: 10 }
    ]),
    User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt"
            }
          },
          newUsers: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])
  ]);

  res.json({
    success: true,
    data: {
      analytics: {
        revenue: revenueByDay,
        matches: matchesByStatus,
        payments: paymentsByMethod,
        topOrganizers,
        userGrowth
      },
      period
    }
  });
}));

/**
 * @route   GET /api/admin/system/export
 * @desc    Export system data (CSV/JSON)
 * @access  Private (Admin only)
 */
router.get('/system/export', [
  query('type').isIn(['users', 'matches', 'payments', 'all']).withMessage('Valid export type required'),
  query('format').optional().isIn(['json', 'csv']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601()
], asyncHandler(async (req, res) => {
  const { type, format = 'json', dateFrom, dateTo } = req.query;
  
  const dateFilter = {};
  if (dateFrom || dateTo) {
    if (dateFrom) dateFilter.$gte = new Date(dateFrom);
    if (dateTo) dateFilter.$lte = new Date(dateTo);
  }

  let data = {};

  if (type === 'users' || type === 'all') {
    const userFilter = dateFrom || dateTo ? { createdAt: dateFilter } : {};
    data.users = await User.find(userFilter).select('-__v');
  }

  if (type === 'matches' || type === 'all') {
    const matchFilter = dateFrom || dateTo ? { createdAt: dateFilter } : {};
    data.matches = await Match.find(matchFilter)
      .populate('organizer', 'name email')
      .select('-__v');
  }

  if (type === 'payments' || type === 'all') {
    const paymentFilter = dateFrom || dateTo ? { createdAt: dateFilter } : {};
    data.payments = await Payment.find(paymentFilter)
      .populate('user', 'name email')
      .populate('match', 'title matchId')
      .select('-__v');
  }

  const filename = `playsplit_${type}_${new Date().toISOString().split('T')[0]}`;

  if (format === 'csv') {
    // Convert to CSV format (simplified)
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    
    let csvContent = '';
    for (const [key, items] of Object.entries(data)) {
      if (items && items.length > 0) {
        csvContent += `\n\n=== ${key.toUpperCase()} ===\n`;
        const headers = Object.keys(items[0].toObject ? items[0].toObject() : items[0]);
        csvContent += headers.join(',') + '\n';
        
        items.forEach(item => {
          const obj = item.toObject ? item.toObject() : item;
          const values = headers.map(header => {
            const value = obj[header];
            return typeof value === 'object' ? JSON.stringify(value) : value;
          });
          csvContent += values.join(',') + '\n';
        });
      }
    }
    
    res.send(csvContent);
  } else {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
    res.json({
      success: true,
      exportDate: new Date().toISOString(),
      filters: { type, dateFrom, dateTo },
      data
    });
  }
}));

/**
 * @route   POST /api/admin/system/maintenance
 * @desc    System maintenance operations
 * @access  Private (Admin only)
 */
router.post('/system/maintenance', [
  body('action').isIn(['cleanup-expired', 'recalculate-stats', 'fix-orphaned-data']).withMessage('Valid action required'),
  body('dryRun').optional().isBoolean()
], asyncHandler(async (req, res) => {
  const { action, dryRun = true } = req.body;
  let results = {};

  try {
    switch (action) {
      case 'cleanup-expired':
        // Clean up expired matches and payments
        const expiredDate = new Date(Date.now() - (90 * 24 * 60 * 60 * 1000)); // 90 days old
        
        const expiredMatches = await Match.find({
          status: { $in: ['cancelled', 'completed'] },
          updatedAt: { $lt: expiredDate }
        }).countDocuments();
        
        const expiredPayments = await Payment.find({
          status: { $in: ['failed', 'expired'] },
          updatedAt: { $lt: expiredDate }
        }).countDocuments();
        
        if (!dryRun) {
          await Match.deleteMany({
            status: { $in: ['cancelled', 'completed'] },
            updatedAt: { $lt: expiredDate }
          });
          
          await Payment.deleteMany({
            status: { $in: ['failed', 'expired'] },
            updatedAt: { $lt: expiredDate }
          });
        }
        
        results = {
          expiredMatchesFound: expiredMatches,
          expiredPaymentsFound: expiredPayments,
          cleaned: !dryRun
        };
        break;
        
      case 'recalculate-stats':
        // Recalculate user statistics
        const users = await User.find({});
        let updatedUsers = 0;
        
        for (const user of users) {
          const matchesPlayed = await Match.countDocuments({ 
            'players.user': user._id,
            status: 'completed'
          });
          
          const matchesOrganized = await Match.countDocuments({ 
            organizer: user._id,
            status: 'completed'
          });
          
          const totalPaidResult = await Payment.aggregate([
            { $match: { user: user._id, status: 'paid' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]);
          
          const totalPaid = totalPaidResult[0]?.total || 0;
          
          if (!dryRun) {
            await User.findByIdAndUpdate(user._id, {
              'stats.matchesPlayed': matchesPlayed,
              'stats.matchesOrganized': matchesOrganized,
              'stats.totalPaid': totalPaid
            });
          }
          
          updatedUsers++;
        }
        
        results = {
          usersProcessed: updatedUsers,
          recalculated: !dryRun
        };
        break;
        
      case 'fix-orphaned-data':
        // Find and fix orphaned data
        const orphanedPayments = await Payment.find({
          $or: [
            { user: { $exists: false } },
            { match: { $exists: false } }
          ]
        }).countDocuments();
        
        const orphanedPlayerRecords = await Match.aggregate([
          { $unwind: '$players' },
          {
            $lookup: {
              from: 'users',
              localField: 'players.user',
              foreignField: '_id',
              as: 'userExists'
            }
          },
          { $match: { userExists: { $size: 0 } } },
          { $count: 'orphanedPlayers' }
        ]);
        
        if (!dryRun) {
          // Clean up orphaned data
          await Payment.deleteMany({
            $or: [
              { user: { $exists: false } },
              { match: { $exists: false } }
            ]
          });
          
          // Remove orphaned player records from matches
          const matchesWithOrphans = await Match.find({
            'players.user': { $exists: true }
          });
          
          for (const match of matchesWithOrphans) {
            for (const player of match.players) {
              const userExists = await User.findById(player.user);
              if (!userExists) {
                match.players = match.players.filter(p => !p.user.equals(player.user));
              }
            }
            await match.save();
          }
        }
        
        results = {
          orphanedPaymentsFound: orphanedPayments,
          orphanedPlayerRecordsFound: orphanedPlayerRecords[0]?.orphanedPlayers || 0,
          cleaned: !dryRun
        };
        break;
    }
    
    res.json({
      success: true,
      message: `Maintenance action '${action}' ${dryRun ? 'analyzed' : 'completed'}`,
      data: { 
        action, 
        dryRun, 
        results,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Maintenance operation failed',
      error: error.message
    });
  }
}));

/**
 * @route   GET /api/admin/system/health
 * @desc    System health check and statistics
 * @access  Private (Admin only)
 */
router.get('/system/health', asyncHandler(async (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  
  const [systemStats, databaseHealth, recentActivity] = await Promise.all([
    // System statistics
    {
      totalUsers: await User.countDocuments(),
      activeUsers: await User.countDocuments({ isActive: true }),
      bannedUsers: await User.countDocuments({ 'ban.isBanned': true }),
      totalMatches: await Match.countDocuments(),
      activeMatches: await Match.countDocuments({ 
        status: { $in: ['open', 'started'] },
        dateTime: { $gte: now }
      }),
      totalPayments: await Payment.countDocuments(),
      successfulPayments: await Payment.countDocuments({ status: 'paid' }),
      failedPayments: await Payment.countDocuments({ status: 'failed' })
    },
    // Database health metrics
    Promise.all([
      User.collection.stats().catch(() => ({ size: 0, count: 0 })),
      Match.collection.stats().catch(() => ({ size: 0, count: 0 })),
      Payment.collection.stats().catch(() => ({ size: 0, count: 0 }))
    ]),
    // Recent activity
    {
      newUsersThisMonth: await User.countDocuments({ 
        createdAt: { $gte: thirtyDaysAgo }
      }),
      newMatchesThisMonth: await Match.countDocuments({ 
        createdAt: { $gte: thirtyDaysAgo }
      }),
      revenueThisMonth: await Payment.aggregate([
        { 
          $match: { 
            status: 'paid',
            createdAt: { $gte: thirtyDaysAgo }
          }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    }
  ]);
  
  const [userStats, matchStats, paymentStats] = databaseHealth;
  
  res.json({
    success: true,
    data: {
      system: {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: '3.0.0',
        environment: process.env.NODE_ENV
      },
      database: {
        collections: {
          users: { count: userStats.count, size: userStats.size },
          matches: { count: matchStats.count, size: matchStats.size },
          payments: { count: paymentStats.count, size: paymentStats.size }
        },
        totalSize: (userStats.size + matchStats.size + paymentStats.size)
      },
      statistics: systemStats,
      activity: {
        ...recentActivity,
        revenueThisMonth: recentActivity.revenueThisMonth[0]?.total || 0
      },
      timestamp: now.toISOString()
    }
  });
}));

/**
 * @route   GET /api/admin/reports/summary
 * @desc    Generate comprehensive admin summary report
 * @access  Private (Admin only)
 */
router.get('/reports/summary', [
  query('period').optional().isIn(['7d', '30d', '90d', '1y']),
  query('detailed').optional().isBoolean()
], asyncHandler(async (req, res) => {
  const { period = '30d', detailed = false } = req.query;
  
  // Calculate date range
  const now = new Date();
  let startDate;
  
  switch (period) {
    case '7d':
      startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      break;
    case '30d':
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      break;
    case '90d':
      startDate = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
      break;
    case '1y':
      startDate = new Date(now.getTime() - (365 * 24 * 60 * 60 * 1000));
      break;
    default:
      startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  }
  
  const reportData = await Promise.all([
    // User metrics
    User.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          new: [{ $match: { createdAt: { $gte: startDate } } }, { $count: 'count' }],
          active: [{ $match: { isActive: true } }, { $count: 'count' }],
          banned: [{ $match: { 'ban.isBanned': true } }, { $count: 'count' }],
          roles: [{ $group: { _id: '$role', count: { $sum: 1 } } }]
        }
      }
    ]),
    
    // Match metrics
    Match.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          new: [{ $match: { createdAt: { $gte: startDate } } }, { $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          upcoming: [
            { $match: { dateTime: { $gte: now }, status: { $in: ['open', 'started'] } } },
            { $count: 'count' }
          ],
          revenue: [
            { $match: { createdAt: { $gte: startDate } } },
            { $group: { _id: null, total: { $sum: '$totalCost' } } }
          ]
        }
      }
    ]),
    
    // Payment metrics
    Payment.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          new: [{ $match: { createdAt: { $gte: startDate } } }, { $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byMethod: [
            { $match: { status: 'paid' } },
            { $group: { _id: '$method', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
          ],
          revenue: [
            { $match: { status: 'paid', createdAt: { $gte: startDate } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]
        }
      }
    ]),
    
    // Top performers (if detailed)
    detailed ? Promise.all([
      // Top organizers
      Match.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: '$organizer', count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      
      // Most active players
      Match.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $unwind: '$players' },
        { $group: { _id: '$players.user', matchCount: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $sort: { matchCount: -1 } },
        { $limit: 10 }
      ])
    ]) : Promise.resolve([[], []])
  ]);
  
  const [userMetrics, matchMetrics, paymentMetrics, topPerformers] = reportData;
  const [topOrganizers, topPlayers] = topPerformers || [[], []];
  
  const report = {
    period,
    startDate: startDate.toISOString(),
    endDate: now.toISOString(),
    generated: now.toISOString(),
    
    summary: {
      users: {
        total: userMetrics[0].total[0]?.count || 0,
        new: userMetrics[0].new[0]?.count || 0,
        active: userMetrics[0].active[0]?.count || 0,
        banned: userMetrics[0].banned[0]?.count || 0,
        byRole: userMetrics[0].roles.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      
      matches: {
        total: matchMetrics[0].total[0]?.count || 0,
        new: matchMetrics[0].new[0]?.count || 0,
        upcoming: matchMetrics[0].upcoming[0]?.count || 0,
        byStatus: matchMetrics[0].byStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        totalRevenue: matchMetrics[0].revenue[0]?.total || 0
      },
      
      payments: {
        total: paymentMetrics[0].total[0]?.count || 0,
        new: paymentMetrics[0].new[0]?.count || 0,
        byStatus: paymentMetrics[0].byStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byMethod: paymentMetrics[0].byMethod.reduce((acc, item) => {
          acc[item._id] = { count: item.count, amount: item.amount };
          return acc;
        }, {}),
        totalRevenue: paymentMetrics[0].revenue[0]?.total || 0
      }
    }
  };
  
  if (detailed) {
    report.details = {
      topOrganizers,
      topPlayers
    };
  }
  
  res.json({
    success: true,
    data: { report }
  });
}));

module.exports = router;
