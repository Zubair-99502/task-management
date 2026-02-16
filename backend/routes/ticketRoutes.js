const express = require('express');
const router = express.Router();
const {
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  deleteTicket,
  addComment,
  getTicketStats,
} = require('../controllers/ticketController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Stats route (admin/agent only) - must be before /:id
router.get('/stats', authorize('admin', 'agent'), getTicketStats);

// CRUD routes
router.route('/').get(getTickets).post(createTicket);

router
  .route('/:id')
  .get(getTicket)
  .put(updateTicket)
  .delete(authorize('admin'), deleteTicket);

// Comments
router.post('/:id/comments', addComment);

module.exports = router;
