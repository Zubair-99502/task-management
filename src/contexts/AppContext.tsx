import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from '@/components/ui/use-toast';
import { APP_CONFIG, getApiMode, setApiMode as persistApiMode, isLiveMode } from '@/lib/config';
import {
  authAPI, ticketAPI, userAPI, healthCheck,
  getToken, setToken as storeToken, clearToken,
  registerUnauthorizedHandler,
} from '@/lib/api';

// ===================== Types =====================
interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'agent' | 'admin';
  department: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface Comment {
  _id: string;
  user: { _id: string; name: string; email: string; role: string };
  content: string;
  isInternal: boolean;
  createdAt: string;
}

interface Ticket {
  _id: string;
  ticketId: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'pending' | 'resolved' | 'closed';
  createdBy: { _id: string; name: string; email: string; role: string };
  assignedTo?: { _id: string; name: string; email: string; role: string } | null;
  department: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  comments?: Comment[];
}

type PageView =
  | 'login' | 'signup' | 'dashboard' | 'tickets'
  | 'create-ticket' | 'ticket-detail' | 'admin'
  | 'admin-users' | 'settings';

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

interface AppContextType {
  // UI
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; department: string }) => Promise<void>;
  logout: () => void;
  // Tickets
  tickets: Ticket[];
  ticketsLoading: boolean;
  selectedTicket: Ticket | null;
  setSelectedTicket: (ticket: Ticket | null) => void;
  fetchTicketDetail: (id: string) => Promise<void>;
  createTicket: (data: any) => Promise<void>;
  updateTicketStatus: (id: string, status: string) => Promise<void>;
  addComment: (ticketId: string, content: string) => Promise<void>;
  deleteTicket: (id: string) => Promise<void>;
  refreshTickets: () => Promise<void>;
  // Users
  users: User[];
  usersLoading: boolean;
  updateUserRole: (id: string, role: string) => Promise<void>;
  toggleUserActive: (id: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
  // Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterStatus: string;
  setFilterStatus: (s: string) => void;
  filterPriority: string;
  setFilterPriority: (p: string) => void;
  // Notifications
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  // API mode
  apiMode: 'demo' | 'live';
  setApiMode: (mode: 'demo' | 'live') => void;
  apiConnected: boolean;
  globalLoading: boolean;
}

const AppContext = createContext<AppContextType>({} as AppContextType);
export const useAppContext = () => useContext(AppContext);

// ===================== Mock Data =====================
const mockUsers: User[] = [
  { _id: '1', name: 'Admin User', email: 'admin@helpdesk.com', role: 'admin', department: 'IT', isActive: true, createdAt: '2025-12-01T10:00:00Z', lastLogin: '2026-02-16T03:00:00Z' },
  { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent', department: 'Support', isActive: true, createdAt: '2025-12-15T10:00:00Z', lastLogin: '2026-02-15T14:00:00Z' },
  { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user', department: 'Engineering', isActive: true, createdAt: '2026-01-05T10:00:00Z', lastLogin: '2026-02-16T01:00:00Z' },
  { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user', department: 'HR', isActive: true, createdAt: '2026-01-10T10:00:00Z', lastLogin: '2026-02-14T09:00:00Z' },
  { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent', department: 'IT', isActive: true, createdAt: '2026-01-02T10:00:00Z', lastLogin: '2026-02-15T18:00:00Z' },
  { _id: '6', name: 'Emily Davis', email: 'emily@company.com', role: 'user', department: 'Finance', isActive: false, createdAt: '2026-01-20T10:00:00Z' },
  { _id: '7', name: 'Robert Chen', email: 'robert@company.com', role: 'user', department: 'Operations', isActive: true, createdAt: '2026-01-25T10:00:00Z', lastLogin: '2026-02-13T11:00:00Z' },
  { _id: '8', name: 'Lisa Park', email: 'lisa@helpdesk.com', role: 'agent', department: 'Support', isActive: true, createdAt: '2026-01-08T10:00:00Z', lastLogin: '2026-02-15T16:00:00Z' },
];

const mockTickets: Ticket[] = [
  { _id: 't1', ticketId: 'HD-001001', title: 'Cannot access email client - Outlook authentication error', description: 'I am unable to access my Outlook email client since this morning. Getting an authentication error every time I try to log in. I have tried resetting my password but the issue persists.\n\nSteps to reproduce:\n1. Open Outlook\n2. Enter credentials\n3. Click Sign In\n4. Error: "Authentication failed."', category: 'Email', priority: 'high', status: 'open', department: 'IT', createdBy: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, assignedTo: { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent' }, tags: ['email', 'outlook', 'authentication'], createdAt: '2026-02-15T09:30:00Z', updatedAt: '2026-02-15T14:00:00Z', comments: [{ _id: 'c1', user: { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent' }, content: 'Checked the email server logs. Certificate update caused the issue. Working on a fix.', isInternal: false, createdAt: '2026-02-15T10:15:00Z' }, { _id: 'c2', user: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, content: 'Thank you for looking into this. Please let me know when resolved.', isInternal: false, createdAt: '2026-02-15T10:30:00Z' }] },
  { _id: 't2', ticketId: 'HD-001002', title: 'New laptop setup required for incoming developer', description: 'Need a new laptop configured with development tools for the new team member starting next Monday.', category: 'Hardware', priority: 'medium', status: 'in-progress', department: 'IT', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent' }, tags: ['hardware', 'setup'], createdAt: '2026-02-14T08:00:00Z', updatedAt: '2026-02-15T11:00:00Z', comments: [] },
  { _id: 't3', ticketId: 'HD-001003', title: 'VPN connection dropping every 30 minutes', description: 'VPN drops every 30 minutes requiring reconnection. Severely affecting remote work.', category: 'Network', priority: 'critical', status: 'open', department: 'IT', createdBy: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, assignedTo: null, tags: ['vpn', 'network'], createdAt: '2026-02-15T14:00:00Z', updatedAt: '2026-02-15T14:00:00Z', comments: [] },
  { _id: 't4', ticketId: 'HD-001004', title: 'Adobe Creative Suite license renewal - 5 seats', description: 'Licenses expiring March 1st. Need renewal for 5 seats. Budget approved.', category: 'Software', priority: 'medium', status: 'pending', department: 'IT', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent' }, tags: ['license', 'adobe'], createdAt: '2026-02-13T10:00:00Z', updatedAt: '2026-02-14T09:00:00Z', comments: [] },
  { _id: 't5', ticketId: 'HD-001005', title: 'Production database queries running 3x slower', description: 'Queries 3x slower since last deployment. Affecting customer-facing APIs.', category: 'Database', priority: 'critical', status: 'in-progress', department: 'Engineering', createdBy: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, assignedTo: { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent' }, tags: ['database', 'performance'], createdAt: '2026-02-15T16:00:00Z', updatedAt: '2026-02-15T17:00:00Z', comments: [{ _id: 'c3', user: { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent' }, content: 'Identified missing index on orders table. Applying fix now.', isInternal: true, createdAt: '2026-02-15T17:00:00Z' }] },
  { _id: 't6', ticketId: 'HD-001006', title: 'Password reset portal returning 500 error', description: 'Self-service password reset returning 500 for all users.', category: 'Account Access', priority: 'high', status: 'resolved', department: 'IT', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent' }, tags: ['password', 'portal'], createdAt: '2026-02-12T08:00:00Z', updatedAt: '2026-02-13T15:00:00Z', comments: [] },
  { _id: 't7', ticketId: 'HD-001007', title: 'Install antivirus on 10 new workstations', description: 'Enterprise antivirus needed on 10 workstations in Building B.', category: 'Security', priority: 'high', status: 'open', department: 'IT', createdBy: { _id: '7', name: 'Robert Chen', email: 'robert@company.com', role: 'user' }, assignedTo: null, tags: ['security', 'antivirus'], createdAt: '2026-02-14T11:00:00Z', updatedAt: '2026-02-14T11:00:00Z', comments: [] },
  { _id: 't8', ticketId: 'HD-001008', title: 'Network printer offline on 3rd floor', description: 'HP LaserJet Pro showing offline. Multiple users affected.', category: 'Hardware', priority: 'low', status: 'closed', department: 'Support', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent' }, tags: ['printer', 'hardware'], createdAt: '2026-02-10T09:00:00Z', updatedAt: '2026-02-11T14:00:00Z', comments: [] },
  { _id: 't9', ticketId: 'HD-001009', title: 'Request for additional monitor - dual screen setup', description: 'Requesting 27-inch monitor for dual screen. Manager approved.', category: 'Hardware', priority: 'low', status: 'pending', department: 'Finance', createdBy: { _id: '7', name: 'Robert Chen', email: 'robert@company.com', role: 'user' }, assignedTo: { _id: '8', name: 'Lisa Park', email: 'lisa@helpdesk.com', role: 'agent' }, tags: ['hardware', 'monitor'], createdAt: '2026-02-13T13:00:00Z', updatedAt: '2026-02-14T10:00:00Z', comments: [] },
  { _id: 't10', ticketId: 'HD-001010', title: 'Slack integration with Jira not syncing', description: 'Slack-Jira integration stopped syncing to #engineering channel.', category: 'Software', priority: 'medium', status: 'open', department: 'Engineering', createdBy: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, assignedTo: null, tags: ['slack', 'jira'], createdAt: '2026-02-15T11:00:00Z', updatedAt: '2026-02-15T11:00:00Z', comments: [] },
  { _id: 't11', ticketId: 'HD-001011', title: 'Conference room AV system not connecting', description: 'AV system in Conference Room A not connecting via HDMI.', category: 'Hardware', priority: 'high', status: 'in-progress', department: 'Support', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: { _id: '8', name: 'Lisa Park', email: 'lisa@helpdesk.com', role: 'agent' }, tags: ['av', 'conference'], createdAt: '2026-02-15T15:00:00Z', updatedAt: '2026-02-15T16:30:00Z', comments: [] },
  { _id: 't12', ticketId: 'HD-001012', title: 'Two-factor authentication setup assistance', description: 'Need help setting up 2FA. QR scanner not working.', category: 'Security', priority: 'medium', status: 'resolved', department: 'IT', createdBy: { _id: '7', name: 'Robert Chen', email: 'robert@company.com', role: 'user' }, assignedTo: { _id: '2', name: 'Sarah Mitchell', email: 'sarah@helpdesk.com', role: 'agent' }, tags: ['2fa', 'security'], createdAt: '2026-02-11T10:00:00Z', updatedAt: '2026-02-12T09:00:00Z', comments: [] },
  { _id: 't13', ticketId: 'HD-001013', title: 'Shared drive access permission denied', description: 'Cannot access Marketing shared drive. Getting Access Denied.', category: 'Account Access', priority: 'medium', status: 'open', department: 'IT', createdBy: { _id: '7', name: 'Robert Chen', email: 'robert@company.com', role: 'user' }, assignedTo: null, tags: ['permissions', 'access'], createdAt: '2026-02-16T02:00:00Z', updatedAt: '2026-02-16T02:00:00Z', comments: [] },
  { _id: 't14', ticketId: 'HD-001014', title: 'Upgrade RAM on development server', description: 'Dev server running out of memory. Need 32GB to 64GB upgrade.', category: 'Hardware', priority: 'medium', status: 'pending', department: 'Engineering', createdBy: { _id: '3', name: 'John Doe', email: 'john@company.com', role: 'user' }, assignedTo: { _id: '5', name: 'Mike Wilson', email: 'mike@helpdesk.com', role: 'agent' }, tags: ['server', 'ram'], createdAt: '2026-02-14T14:00:00Z', updatedAt: '2026-02-15T08:00:00Z', comments: [] },
  { _id: 't15', ticketId: 'HD-001015', title: 'WiFi dead zone in break room area', description: 'WiFi dead zone in break room. Need additional access point.', category: 'Network', priority: 'low', status: 'open', department: 'Support', createdBy: { _id: '4', name: 'Jane Smith', email: 'jane@company.com', role: 'user' }, assignedTo: null, tags: ['wifi', 'network'], createdAt: '2026-02-15T12:00:00Z', updatedAt: '2026-02-15T12:00:00Z', comments: [] },
];

const mockNotifications: Notification[] = [
  { id: 'n1', message: 'Ticket HD-001003 has been marked as critical', time: '2 hours ago', read: false },
  { id: 'n2', message: 'Sarah Mitchell commented on HD-001001', time: '4 hours ago', read: false },
  { id: 'n3', message: 'New ticket HD-001013 has been created', time: '5 hours ago', read: false },
  { id: 'n4', message: 'Ticket HD-001006 has been resolved', time: '1 day ago', read: true },
  { id: 'n5', message: 'Mike Wilson assigned to HD-001005', time: '1 day ago', read: true },
];

// Demo credentials lookup
const demoAccounts: Record<string, { password: string; user: User }> = {
  'admin@helpdesk.com': { password: 'admin123', user: mockUsers[0] },
  'agent@helpdesk.com': { password: 'agent123', user: mockUsers[1] },
  'user@helpdesk.com': { password: 'user123', user: mockUsers[2] },
  'sarah@helpdesk.com': { password: 'agent123', user: mockUsers[1] },
  'john@company.com': { password: 'user123', user: mockUsers[2] },
  'jane@company.com': { password: 'user123', user: mockUsers[3] },
};

// ===================== Provider =====================
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiMode, setApiModeState] = useState<'demo' | 'live'>(getApiMode);
  const [apiConnected, setApiConnected] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(true);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState<PageView>('login');

  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const live = apiMode === 'live';

  // ---- Helpers ----
  const handleSetApiMode = (mode: 'demo' | 'live') => {
    persistApiMode(mode);
    setApiModeState(mode);
    // If switching to demo and not authenticated, load mock data
    if (mode === 'demo' && !token) {
      setTickets(mockTickets);
      setUsers(mockUsers);
    }
  };

  const forceLogout = useCallback(() => {
    setTokenState(null);
    setUser(null);
    clearToken();
    localStorage.removeItem(APP_CONFIG.USER_KEY);
    setCurrentPage('login');
    setSelectedTicket(null);
    setTickets([]);
    setUsers([]);
    toast({ title: 'Session expired', description: 'Please log in again.' });
  }, []);

  // Register the 401 handler so the API layer can trigger logout
  useEffect(() => {
    registerUnauthorizedHandler(forceLogout);
  }, [forceLogout]);

  // ---- Initialization ----
  useEffect(() => {
    const init = async () => {
      setGlobalLoading(true);

      // Check if backend is reachable (only in live mode)
      if (live) {
        const ok = await healthCheck();
        setApiConnected(ok);
        if (!ok) {
          toast({
            title: 'Backend unreachable',
            description: 'Cannot connect to API server. Falling back to demo mode.',
            variant: 'destructive',
          });
          handleSetApiMode('demo');
        }
      }

      const savedToken = getToken();
      const savedUser = localStorage.getItem(APP_CONFIG.USER_KEY);

      if (savedToken && savedUser) {
        try {
          const parsed = JSON.parse(savedUser) as User;

          if (live && apiConnected) {
            // Validate token with the server
            try {
              const res = await authAPI.getMe();
              setUser(res.data);
              setTokenState(savedToken);
              localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(res.data));
              setCurrentPage('dashboard');
            } catch {
              // Token invalid – clear and show login
              clearToken();
              localStorage.removeItem(APP_CONFIG.USER_KEY);
            }
          } else {
            // Demo mode – trust localStorage
            setTokenState(savedToken);
            setUser(parsed);
            setCurrentPage('dashboard');
          }
        } catch {
          clearToken();
          localStorage.removeItem(APP_CONFIG.USER_KEY);
        }
      }

      setGlobalLoading(false);
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Load data when authenticated ----
  const refreshTickets = useCallback(async () => {
    if (!token) return;
    setTicketsLoading(true);
    try {
      if (live) {
        const res = await ticketAPI.getAll({ limit: '100' });
        setTickets(res.data || []);
      } else {
        setTickets(mockTickets);
      }
    } catch (err: any) {
      if (err?.status !== 401) {
        toast({ title: 'Failed to load tickets', description: err.message, variant: 'destructive' });
      }
      if (!live) setTickets(mockTickets);
    } finally {
      setTicketsLoading(false);
    }
  }, [token, live]);

  const refreshUsers = useCallback(async () => {
    if (!token) return;
    if (user?.role !== 'admin' && user?.role !== 'agent') {
      if (!live) setUsers(mockUsers);
      return;
    }
    setUsersLoading(true);
    try {
      if (live) {
        const res = await userAPI.getAll({ limit: '100' });
        setUsers(res.data || []);
      } else {
        setUsers(mockUsers);
      }
    } catch (err: any) {
      if (err?.status !== 401) {
        toast({ title: 'Failed to load users', description: err.message, variant: 'destructive' });
      }
      if (!live) setUsers(mockUsers);
    } finally {
      setUsersLoading(false);
    }
  }, [token, live, user?.role]);

  // Load data on auth
  useEffect(() => {
    if (token && user) {
      refreshTickets();
      refreshUsers();
    }
  }, [token, user, refreshTickets, refreshUsers]);

  // ---- Polling in live mode ----
  useEffect(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (live && token) {
      pollRef.current = setInterval(() => {
        refreshTickets();
      }, APP_CONFIG.POLL_INTERVAL);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [live, token, refreshTickets]);

  // ===================== Auth =====================
  const login = async (email: string, password: string) => {
    if (live) {
      const res = await authAPI.login(email, password);
      const { token: jwt, ...userData } = res.data;
      storeToken(jwt);
      localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(userData));
      setTokenState(jwt);
      setUser(userData as User);
      setCurrentPage('dashboard');
      toast({ title: 'Welcome back!', description: `Logged in as ${userData.name}` });
    } else {
      // Demo mode
      const account = demoAccounts[email];
      if (account && account.password === password) {
        const demoToken = 'demo-jwt-' + Date.now();
        storeToken(demoToken);
        localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(account.user));
        setTokenState(demoToken);
        setUser(account.user);
        setCurrentPage('dashboard');
        toast({ title: 'Welcome back!', description: `Logged in as ${account.user.name}` });
      } else {
        throw new Error('Invalid credentials. Try admin@helpdesk.com / admin123');
      }
    }
  };

  const signup = async (data: { name: string; email: string; password: string; department: string }) => {
    if (live) {
      const res = await authAPI.register(data);
      const { token: jwt, ...userData } = res.data;
      storeToken(jwt);
      localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(userData));
      setTokenState(jwt);
      setUser(userData as User);
      setCurrentPage('dashboard');
      toast({ title: 'Account created!', description: 'Welcome to HelpDesk Pro' });
    } else {
      const newUser: User = {
        _id: 'u' + Date.now(),
        name: data.name,
        email: data.email,
        role: 'user',
        department: data.department,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      const demoToken = 'demo-jwt-' + Date.now();
      storeToken(demoToken);
      localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(newUser));
      setTokenState(demoToken);
      setUser(newUser);
      setUsers(prev => [...prev, newUser]);
      setCurrentPage('dashboard');
      toast({ title: 'Account created!', description: 'Welcome to HelpDesk Pro' });
    }
  };

  const logout = () => {
    setTokenState(null);
    setUser(null);
    clearToken();
    localStorage.removeItem(APP_CONFIG.USER_KEY);
    setCurrentPage('login');
    setSelectedTicket(null);
    setTickets([]);
    setUsers([]);
    toast({ title: 'Logged out', description: 'See you next time!' });
  };

  // ===================== Tickets =====================
  const createTicket = async (data: any) => {
    if (live) {
      try {
        const res = await ticketAPI.create(data);
        setTickets(prev => [res.data, ...prev]);
        setCurrentPage('tickets');
        toast({ title: 'Ticket created!', description: `${res.data.ticketId} has been submitted` });
      } catch (err: any) {
        toast({ title: 'Failed to create ticket', description: err.message, variant: 'destructive' });
        throw err;
      }
    } else {
      const newTicket: Ticket = {
        _id: 't' + Date.now(),
        ticketId: `HD-${String(1016 + tickets.length).padStart(6, '0')}`,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        status: 'open',
        department: data.department || user?.department || 'IT',
        createdBy: { _id: user!._id, name: user!.name, email: user!.email, role: user!.role },
        assignedTo: null,
        tags: data.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
      };
      setTickets(prev => [newTicket, ...prev]);
      setCurrentPage('tickets');
      toast({ title: 'Ticket created!', description: `${newTicket.ticketId} has been submitted` });
    }
  };

  const fetchTicketDetail = async (id: string) => {
    if (live) {
      try {
        const res = await ticketAPI.getOne(id);
        setSelectedTicket(res.data);
      } catch (err: any) {
        toast({ title: 'Failed to load ticket', description: err.message, variant: 'destructive' });
      }
    } else {
      const t = tickets.find(t => t._id === id);
      if (t) setSelectedTicket(t);
    }
  };

  const updateTicketStatus = async (id: string, status: string) => {
    if (live) {
      try {
        const res = await ticketAPI.update(id, { status });
        setTickets(prev => prev.map(t => t._id === id ? res.data : t));
        if (selectedTicket?._id === id) setSelectedTicket(res.data);
        toast({ title: 'Status updated', description: `Ticket status changed to ${status}` });
      } catch (err: any) {
        toast({ title: 'Failed to update status', description: err.message, variant: 'destructive' });
      }
    } else {
      setTickets(prev => prev.map(t => t._id === id ? { ...t, status: status as any, updatedAt: new Date().toISOString() } : t));
      if (selectedTicket?._id === id) {
        setSelectedTicket(prev => prev ? { ...prev, status: status as any, updatedAt: new Date().toISOString() } : null);
      }
      toast({ title: 'Status updated', description: `Ticket status changed to ${status}` });
    }
  };

  const addComment = async (ticketId: string, content: string) => {
    if (live) {
      try {
        const res = await ticketAPI.addComment(ticketId, content);
        const newComment = res.data;
        setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, comments: [...(t.comments || []), newComment] } : t));
        if (selectedTicket?._id === ticketId) {
          setSelectedTicket(prev => prev ? { ...prev, comments: [...(prev.comments || []), newComment] } : null);
        }
        toast({ title: 'Comment added' });
      } catch (err: any) {
        toast({ title: 'Failed to add comment', description: err.message, variant: 'destructive' });
      }
    } else {
      const newComment: Comment = {
        _id: 'c' + Date.now(),
        user: { _id: user!._id, name: user!.name, email: user!.email, role: user!.role },
        content,
        isInternal: false,
        createdAt: new Date().toISOString(),
      };
      setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, comments: [...(t.comments || []), newComment] } : t));
      if (selectedTicket?._id === ticketId) {
        setSelectedTicket(prev => prev ? { ...prev, comments: [...(prev.comments || []), newComment] } : null);
      }
    }
  };

  const deleteTicket = async (id: string) => {
    if (live) {
      try {
        await ticketAPI.delete(id);
        setTickets(prev => prev.filter(t => t._id !== id));
        if (selectedTicket?._id === id) { setSelectedTicket(null); setCurrentPage('tickets'); }
        toast({ title: 'Ticket deleted' });
      } catch (err: any) {
        toast({ title: 'Failed to delete ticket', description: err.message, variant: 'destructive' });
      }
    } else {
      setTickets(prev => prev.filter(t => t._id !== id));
      if (selectedTicket?._id === id) { setSelectedTicket(null); setCurrentPage('tickets'); }
      toast({ title: 'Ticket deleted' });
    }
  };

  // ===================== Users =====================
  const updateUserRole = async (id: string, role: string) => {
    if (live) {
      try {
        const res = await userAPI.update(id, { role });
        setUsers(prev => prev.map(u => u._id === id ? res.data : u));
        toast({ title: 'Role updated', description: `User role changed to ${role}` });
      } catch (err: any) {
        toast({ title: 'Failed to update role', description: err.message, variant: 'destructive' });
      }
    } else {
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role: role as any } : u));
      toast({ title: 'Role updated', description: `User role changed to ${role}` });
    }
  };

  const toggleUserActive = async (id: string) => {
    const target = users.find(u => u._id === id);
    if (!target) return;
    const newStatus = !target.isActive;

    if (live) {
      try {
        const res = await userAPI.update(id, { isActive: newStatus });
        setUsers(prev => prev.map(u => u._id === id ? res.data : u));
        toast({ title: 'Status updated', description: `User ${newStatus ? 'activated' : 'deactivated'}` });
      } catch (err: any) {
        toast({ title: 'Failed to update status', description: err.message, variant: 'destructive' });
      }
    } else {
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: newStatus } : u));
      toast({ title: 'Status updated', description: `User ${newStatus ? 'activated' : 'deactivated'}` });
    }
  };

  // ===================== Misc =====================
  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  // ===================== Render =====================
  return (
    <AppContext.Provider value={{
      sidebarOpen, toggleSidebar, currentPage, setCurrentPage,
      user, token, isAuthenticated: !!token,
      login, signup, logout,
      tickets, ticketsLoading, selectedTicket, setSelectedTicket,
      fetchTicketDetail, createTicket, updateTicketStatus, addComment, deleteTicket,
      refreshTickets,
      users, usersLoading, updateUserRole, toggleUserActive, refreshUsers,
      searchQuery, setSearchQuery, filterStatus, setFilterStatus,
      filterPriority, setFilterPriority,
      notifications, markNotificationRead,
      apiMode, setApiMode: handleSetApiMode, apiConnected, globalLoading,
    }}>
      {children}
    </AppContext.Provider>
  );
};
