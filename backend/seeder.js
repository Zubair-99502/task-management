const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Ticket = require('./models/Ticket');
const Comment = require('./models/Comment');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Ticket.deleteMany();
    await Comment.deleteMany();

    console.log('Data cleared...');

    // Create users
    const salt = await bcrypt.genSalt(10);

    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@helpdesk.com',
        password: 'admin123',
        role: 'admin',
        department: 'IT',
      },
      {
        name: 'Sarah Agent',
        email: 'agent@helpdesk.com',
        password: 'agent123',
        role: 'agent',
        department: 'Support',
      },
      {
        name: 'John Doe',
        email: 'user@helpdesk.com',
        password: 'user123',
        role: 'user',
        department: 'Engineering',
      },
      {
        name: 'Jane Smith',
        email: 'jane@helpdesk.com',
        password: 'user123',
        role: 'user',
        department: 'HR',
      },
      {
        name: 'Mike Wilson',
        email: 'mike@helpdesk.com',
        password: 'user123',
        role: 'agent',
        department: 'IT',
      },
    ]);

    console.log('Users created...');

    // Create tickets
    const tickets = await Ticket.create([
      {
        title: 'Cannot access email client',
        description:
          'I am unable to access my Outlook email client since this morning. Getting authentication error.',
        category: 'Email',
        priority: 'high',
        status: 'open',
        department: 'IT',
        createdBy: users[2]._id,
        assignedTo: users[1]._id,
        tags: ['email', 'outlook', 'authentication'],
      },
      {
        title: 'New laptop setup required',
        description:
          'Need a new laptop configured with development tools for the new team member starting next week.',
        category: 'Hardware',
        priority: 'medium',
        status: 'in-progress',
        department: 'IT',
        createdBy: users[3]._id,
        assignedTo: users[4]._id,
        tags: ['hardware', 'setup', 'new-hire'],
      },
      {
        title: 'VPN connection dropping frequently',
        description:
          'VPN connection drops every 30 minutes requiring reconnection. Affecting remote work productivity.',
        category: 'Network',
        priority: 'critical',
        status: 'open',
        department: 'IT',
        createdBy: users[2]._id,
        tags: ['vpn', 'network', 'remote'],
      },
      {
        title: 'Software license renewal for Adobe Suite',
        description:
          'Adobe Creative Suite licenses for the design team are expiring next month. Need renewal for 5 seats.',
        category: 'Software',
        priority: 'medium',
        status: 'pending',
        department: 'IT',
        createdBy: users[3]._id,
        assignedTo: users[1]._id,
        tags: ['license', 'adobe', 'renewal'],
      },
      {
        title: 'Database performance degradation',
        description:
          'Production database queries are running 3x slower than usual. Need immediate investigation.',
        category: 'Database',
        priority: 'critical',
        status: 'in-progress',
        department: 'Engineering',
        createdBy: users[2]._id,
        assignedTo: users[4]._id,
        tags: ['database', 'performance', 'production'],
      },
      {
        title: 'Password reset not working',
        description:
          'The self-service password reset portal is returning a 500 error for all users.',
        category: 'Account Access',
        priority: 'high',
        status: 'resolved',
        department: 'IT',
        createdBy: users[3]._id,
        assignedTo: users[1]._id,
        tags: ['password', 'portal', 'error'],
      },
      {
        title: 'Install antivirus on new machines',
        description:
          'Need antivirus software installed on 10 new workstations in Building B.',
        category: 'Security',
        priority: 'high',
        status: 'open',
        department: 'IT',
        createdBy: users[2]._id,
        tags: ['security', 'antivirus', 'installation'],
      },
      {
        title: 'Printer not working on 3rd floor',
        description:
          'The network printer on the 3rd floor is showing offline status. Multiple users affected.',
        category: 'Hardware',
        priority: 'low',
        status: 'closed',
        department: 'Support',
        createdBy: users[3]._id,
        assignedTo: users[4]._id,
        tags: ['printer', 'hardware', 'network'],
      },
    ]);

    console.log('Tickets created...');

    // Create comments
    await Comment.create([
      {
        ticket: tickets[0]._id,
        user: users[1]._id,
        content:
          'I have checked the email server logs. It seems there was a certificate update that caused the issue. Working on a fix.',
      },
      {
        ticket: tickets[0]._id,
        user: users[2]._id,
        content:
          'Thank you for looking into this. Please let me know when it is resolved.',
      },
      {
        ticket: tickets[4]._id,
        user: users[4]._id,
        content:
          'Identified the issue - a missing index on the orders table. Applying fix now.',
        isInternal: true,
      },
    ]);

    console.log('Comments created...');
    console.log('');
    console.log('=== Seed Data Complete ===');
    console.log('');
    console.log('Test Accounts:');
    console.log('  Admin:  admin@helpdesk.com / admin123');
    console.log('  Agent:  agent@helpdesk.com / agent123');
    console.log('  User:   user@helpdesk.com  / user123');
    console.log('');

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
