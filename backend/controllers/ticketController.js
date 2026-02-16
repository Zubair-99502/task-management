const asyncHandler = require('express-async-handler');
const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = asyncHandler(async (req, res) => {
  const { title, description, category, priority, department, tags, dueDate } =
    req.body;

  const ticket = await Ticket.create({
    title,
    description,
    category,
    priority: priority || 'medium',
    department: department || 'IT',
    tags: tags || [],
    dueDate,
    createdBy: req.user._id,
  });

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role');

  res.status(201).json({
    success: true,
    data: populatedTicket,
  });
});

// @desc    Get all tickets (with filters & pagination)
// @route   GET /api/tickets
// @access  Private
const getTickets = asyncHandler(async (req, res) => {
  const {
    status,
    priority,
    category,
    department,
    search,
    assignedTo,
    sortBy,
    order,
    page = 1,
    limit = 10,
  } = req.query;

  const query = {};

  // Role-based filtering
  if (req.user.role === 'user') {
    query.createdBy = req.user._id;
  } else if (req.user.role === 'agent') {
    query.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
  }
  // Admin can see all tickets

  // Apply filters
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (department) query.department = department;
  if (assignedTo) query.assignedTo = assignedTo;

  // Search by title or ticketId
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { ticketId: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Sort configuration
  const sortConfig = {};
  if (sortBy) {
    sortConfig[sortBy] = order === 'asc' ? 1 : -1;
  } else {
    sortConfig.createdAt = -1;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort(sortConfig)
      .skip(skip)
      .limit(parseInt(limit)),
    Ticket.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: tickets,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
});

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate('createdBy', 'name email role department')
    .populate('assignedTo', 'name email role department');

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  // Check access
  if (
    req.user.role === 'user' &&
    ticket.createdBy._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to view this ticket');
  }

  // Get comments for this ticket
  const comments = await Comment.find({ ticket: ticket._id })
    .populate('user', 'name email role')
    .sort({ createdAt: 1 });

  res.json({
    success: true,
    data: { ...ticket.toObject(), comments },
  });
});

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private
const updateTicket = asyncHandler(async (req, res) => {
  let ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  // Check permissions
  const isOwner = ticket.createdBy.toString() === req.user._id.toString();
  const isAdminOrAgent = ['admin', 'agent'].includes(req.user.role);

  if (!isOwner && !isAdminOrAgent) {
    res.status(403);
    throw new Error('Not authorized to update this ticket');
  }

  // Users can only update certain fields
  if (req.user.role === 'user') {
    const allowedFields = ['title', 'description', 'category', 'priority'];
    const updateFields = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });
    ticket = await Ticket.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');
  } else {
    ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');
  }

  res.json({
    success: true,
    data: ticket,
  });
});

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private (Admin only)
const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  // Delete associated comments
  await Comment.deleteMany({ ticket: ticket._id });
  await ticket.deleteOne();

  res.json({
    success: true,
    message: 'Ticket deleted successfully',
  });
});

// @desc    Add comment to ticket
// @route   POST /api/tickets/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  const comment = await Comment.create({
    ticket: ticket._id,
    user: req.user._id,
    content: req.body.content,
    isInternal: req.body.isInternal || false,
  });

  const populatedComment = await Comment.findById(comment._id).populate(
    'user',
    'name email role'
  );

  res.status(201).json({
    success: true,
    data: populatedComment,
  });
});

// @desc    Get ticket statistics
// @route   GET /api/tickets/stats
// @access  Private (Admin/Agent)
const getTicketStats = asyncHandler(async (req, res) => {
  const [statusStats, priorityStats, categoryStats, recentTickets] =
    await Promise.all([
      Ticket.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Ticket.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Ticket.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Ticket.find()
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

  const totalTickets = await Ticket.countDocuments();
  const openTickets = await Ticket.countDocuments({ status: 'open' });
  const resolvedTickets = await Ticket.countDocuments({ status: 'resolved' });
  const overdueTickets = await Ticket.countDocuments({
    dueDate: { $lt: new Date() },
    status: { $nin: ['resolved', 'closed'] },
  });

  res.json({
    success: true,
    data: {
      totalTickets,
      openTickets,
      resolvedTickets,
      overdueTickets,
      statusStats,
      priorityStats,
      categoryStats,
      recentTickets,
    },
  });
});

module.exports = {
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  deleteTicket,
  addComment,
  getTicketStats,
};
