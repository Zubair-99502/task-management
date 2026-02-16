import React, { useState, useMemo } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  Search, Filter, Plus, ChevronDown, ChevronUp, ArrowUpDown,
  MoreHorizontal, Eye, Edit, Trash2, ChevronLeft, ChevronRight, RefreshCw, Loader2
} from 'lucide-react';

const TicketListPage: React.FC = () => {
  const {
    tickets, setCurrentPage, setSelectedTicket, user,
    searchQuery, setSearchQuery, filterStatus, setFilterStatus,
    filterPriority, setFilterPriority, deleteTicket, updateTicketStatus,
    ticketsLoading, refreshTickets
  } = useAppContext();

  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterCategory, setFilterCategory] = useState('all');
  const [currentPageNum, setCurrentPageNum] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const itemsPerPage = 8;

  const filteredTickets = useMemo(() => {
    let result = [...tickets];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) || t.ticketId.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) || t.createdBy.name.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== 'all') result = result.filter(t => t.status === filterStatus);
    if (filterPriority !== 'all') result = result.filter(t => t.priority === filterPriority);
    if (filterCategory !== 'all') result = result.filter(t => t.category === filterCategory);
    if (user?.role === 'user') result = result.filter(t => t.createdBy._id === user._id);
    result.sort((a: any, b: any) => {
      const po = { critical: 4, high: 3, medium: 2, low: 1 };
      let aV = sortField === 'priority' ? po[a.priority as keyof typeof po] : a[sortField];
      let bV = sortField === 'priority' ? po[b.priority as keyof typeof po] : b[sortField];
      if (typeof aV === 'string') { aV = aV.toLowerCase(); bV = bV.toLowerCase(); }
      return sortOrder === 'asc' ? (aV > bV ? 1 : -1) : (aV < bV ? 1 : -1);
    });
    return result;
  }, [tickets, searchQuery, filterStatus, filterPriority, filterCategory, sortField, sortOrder, user]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice((currentPageNum - 1) * itemsPerPage, currentPageNum * itemsPerPage);

  const handleSort = (field: string) => {
    if (sortField === field) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortOrder('desc'); }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try { await deleteTicket(id); } finally { setDeletingId(null); setActionMenu(null); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    setUpdatingId(id);
    try { await updateTicketStatus(id, status); } finally { setUpdatingId(null); setActionMenu(null); }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 text-gray-300" />;
    return sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />;
  };

  const priorityColor: Record<string, string> = { critical: 'bg-red-100 text-red-700 border-red-200', high: 'bg-orange-100 text-orange-700 border-orange-200', medium: 'bg-yellow-100 text-yellow-700 border-yellow-200', low: 'bg-green-100 text-green-700 border-green-200' };
  const statusColor: Record<string, string> = { open: 'bg-amber-100 text-amber-700', 'in-progress': 'bg-indigo-100 text-indigo-700', pending: 'bg-purple-100 text-purple-700', resolved: 'bg-emerald-100 text-emerald-700', closed: 'bg-gray-100 text-gray-600' };
  const categories = ['Hardware', 'Software', 'Network', 'Email', 'Account Access', 'Security', 'Database', 'Other'];
  const timeAgo = (date: string) => { const h = Math.floor((Date.now() - new Date(date).getTime()) / 3600000); if (h < 1) return 'Just now'; if (h < 24) return `${h}h ago`; return `${Math.floor(h / 24)}d ago`; };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">All Tickets</h2>
          <p className="text-sm text-gray-500">{filteredTickets.length} tickets found</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refreshTickets} disabled={ticketsLoading} className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50" title="Refresh">
            <RefreshCw className={`w-4 h-4 text-gray-500 ${ticketsLoading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={() => setCurrentPage('create-ticket')} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20">
            <Plus className="w-4 h-4" /> New Ticket
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by title, ID, or description..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setCurrentPageNum(1); }} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setCurrentPageNum(1); }} className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="all">All Status</option><option value="open">Open</option><option value="in-progress">In Progress</option><option value="pending">Pending</option><option value="resolved">Resolved</option><option value="closed">Closed</option>
            </select>
            <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setCurrentPageNum(1); }} className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="all">All Priority</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
            </select>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-3 py-2.5 border rounded-lg text-sm transition-colors ${showFilters ? 'border-blue-300 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <Filter className="w-4 h-4" /> More
            </button>
          </div>
        </div>
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-3">
            <select value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setCurrentPageNum(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="all">All Categories</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => { setFilterStatus('all'); setFilterPriority('all'); setFilterCategory('all'); setSearchQuery(''); setCurrentPageNum(1); }} className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">Clear Filters</button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {ticketsLoading && tickets.length === 0 ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /><span className="ml-3 text-gray-500 text-sm">Loading tickets...</span></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  {[
                    { label: 'Ticket', field: 'ticketId', w: 'w-28' }, { label: 'Title', field: 'title', w: '' },
                    { label: 'Priority', field: 'priority', w: 'w-28' }, { label: 'Status', field: 'status', w: 'w-32' },
                    { label: 'Category', field: 'category', w: 'w-32 hidden lg:table-cell' },
                    { label: 'Created', field: 'createdAt', w: 'w-28 hidden md:table-cell' }, { label: '', field: '', w: 'w-12' },
                  ].map((col, i) => (
                    <th key={i} className={`text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${col.w} ${col.field ? 'cursor-pointer hover:text-gray-700 select-none' : ''}`} onClick={() => col.field && handleSort(col.field)}>
                      <div className="flex items-center gap-1">{col.label}{col.field && <SortIcon field={col.field} />}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedTickets.map(ticket => (
                  <tr key={ticket._id} className={`hover:bg-blue-50/30 transition-colors group ${(deletingId === ticket._id || updatingId === ticket._id) ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3.5"><span className="text-xs font-mono text-blue-600 font-semibold">{ticket.ticketId}</span></td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => { setSelectedTicket(ticket); setCurrentPage('ticket-detail'); }} className="text-left">
                        <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">{ticket.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{ticket.createdBy.name}{ticket.assignedTo ? ` → ${ticket.assignedTo.name}` : ''}</p>
                      </button>
                    </td>
                    <td className="px-4 py-3.5"><span className={`text-[11px] px-2.5 py-1 rounded-full font-semibold border ${priorityColor[ticket.priority]}`}>{ticket.priority}</span></td>
                    <td className="px-4 py-3.5"><span className={`text-[11px] px-2.5 py-1 rounded-full font-medium capitalize ${statusColor[ticket.status]}`}>{ticket.status.replace('-', ' ')}</span></td>
                    <td className="px-4 py-3.5 hidden lg:table-cell"><span className="text-xs text-gray-600">{ticket.category}</span></td>
                    <td className="px-4 py-3.5 hidden md:table-cell"><span className="text-xs text-gray-500">{timeAgo(ticket.createdAt)}</span></td>
                    <td className="px-4 py-3.5 relative">
                      <button onClick={(e) => { e.stopPropagation(); setActionMenu(actionMenu === ticket._id ? null : ticket._id); }} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-gray-400" />
                      </button>
                      {actionMenu === ticket._id && (
                        <div className="absolute right-4 top-12 w-44 bg-white rounded-xl shadow-xl border border-gray-200 z-20 overflow-hidden">
                          <button onClick={() => { setSelectedTicket(ticket); setCurrentPage('ticket-detail'); setActionMenu(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <Eye className="w-4 h-4 text-gray-400" /> View Details
                          </button>
                          {(user?.role === 'admin' || user?.role === 'agent') && (
                            <>
                              <button onClick={() => handleStatusUpdate(ticket._id, ticket.status === 'open' ? 'in-progress' : 'resolved')} disabled={updatingId === ticket._id} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                                {updatingId === ticket._id ? <Loader2 className="w-4 h-4 animate-spin text-gray-400" /> : <Edit className="w-4 h-4 text-gray-400" />} Update Status
                              </button>
                              <button onClick={() => handleDelete(ticket._id)} disabled={deletingId === ticket._id} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
                                {deletingId === ticket._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {paginatedTickets.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center">
                    <p className="text-gray-400 text-sm">No tickets found matching your criteria</p>
                    <button onClick={() => { setFilterStatus('all'); setFilterPriority('all'); setSearchQuery(''); }} className="text-blue-600 text-sm mt-2 hover:underline">Clear filters</button>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">Showing {(currentPageNum - 1) * itemsPerPage + 1} to {Math.min(currentPageNum * itemsPerPage, filteredTickets.length)} of {filteredTickets.length}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPageNum(p => Math.max(1, p - 1))} disabled={currentPageNum === 1} className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPageNum(p)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === currentPageNum ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>{p}</button>
              ))}
              <button onClick={() => setCurrentPageNum(p => Math.min(totalPages, p + 1))} disabled={currentPageNum === totalPages} className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketListPage;
