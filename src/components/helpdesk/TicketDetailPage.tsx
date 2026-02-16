import React, { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  ArrowLeft, Clock, Tag, MessageSquare, Send, User, Calendar,
  Building, AlertCircle, CheckCircle2, Trash2, Edit, Loader2
} from 'lucide-react';

const TicketDetailPage: React.FC = () => {
  const {
    selectedTicket, setCurrentPage, user, updateTicketStatus,
    addComment, deleteTicket, fetchTicketDetail, apiMode
  } = useAppContext();
  const [commentText, setCommentText] = useState('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Fetch full detail in live mode
  useEffect(() => {
    if (selectedTicket && apiMode === 'live') {
      setDetailLoading(true);
      fetchTicketDetail(selectedTicket._id).finally(() => setDetailLoading(false));
    }
  }, [selectedTicket?._id, apiMode]);

  if (!selectedTicket) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">No ticket selected</p>
        <button onClick={() => setCurrentPage('tickets')} className="text-blue-600 mt-2 hover:underline text-sm">Go to Tickets</button>
      </div>
    );
  }

  const ticket = selectedTicket;
  const isAdminOrAgent = user?.role === 'admin' || user?.role === 'agent';

  const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
    critical: { color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-200' },
    high: { color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-200' },
    medium: { color: 'text-yellow-700', bg: 'bg-yellow-100', border: 'border-yellow-200' },
    low: { color: 'text-green-700', bg: 'bg-green-100', border: 'border-green-200' },
  };
  const statusConfig: Record<string, { color: string; bg: string; icon: any }> = {
    open: { color: 'text-amber-700', bg: 'bg-amber-100', icon: AlertCircle },
    'in-progress': { color: 'text-indigo-700', bg: 'bg-indigo-100', icon: Clock },
    pending: { color: 'text-purple-700', bg: 'bg-purple-100', icon: Clock },
    resolved: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle2 },
    closed: { color: 'text-gray-600', bg: 'bg-gray-100', icon: CheckCircle2 },
  };

  const statuses = ['open', 'in-progress', 'pending', 'resolved', 'closed'];
  const pConfig = priorityConfig[ticket.priority];
  const sConfig = statusConfig[ticket.status];

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSendingComment(true);
    try { await addComment(ticket._id, commentText.trim()); setCommentText(''); } finally { setSendingComment(false); }
  };

  const handleStatusChange = async (status: string) => {
    setUpdatingStatus(true);
    try { await updateTicketStatus(ticket._id, status); } finally { setUpdatingStatus(false); setShowStatusMenu(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteTicket(ticket._id); } finally { setDeleting(false); setShowDeleteConfirm(false); }
  };

  const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="max-w-5xl mx-auto">
      <button onClick={() => setCurrentPage('tickets')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"><ArrowLeft className="w-4 h-4" /> Back to Tickets</button>

      {detailLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /><span className="ml-3 text-gray-500">Loading ticket details...</span></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-blue-600 font-semibold bg-blue-50 px-3 py-1 rounded-lg">{ticket.ticketId}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${pConfig.bg} ${pConfig.color} ${pConfig.border}`}>{ticket.priority}</span>
                </div>
                <div className="relative">
                  <button onClick={() => setShowStatusMenu(!showStatusMenu)} disabled={updatingStatus} className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${sConfig.bg} ${sConfig.color} ${updatingStatus ? 'opacity-60' : ''}`}>
                    {updatingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <sConfig.icon className="w-3.5 h-3.5" />}
                    {ticket.status.replace('-', ' ')}
                    {isAdminOrAgent && !updatingStatus && <Edit className="w-3 h-3 ml-1" />}
                  </button>
                  {showStatusMenu && isAdminOrAgent && !updatingStatus && (
                    <div className="absolute right-0 top-10 w-44 bg-white rounded-xl shadow-xl border border-gray-200 z-20 overflow-hidden">
                      {statuses.map(s => (
                        <button key={s} onClick={() => handleStatusChange(s)} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors capitalize ${s === ticket.status ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'}`}>{s.replace('-', ' ')}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-4">{ticket.title}</h1>
              <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">{ticket.description}</div>
              {ticket.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                  {ticket.tags.map(tag => <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"><Tag className="w-3 h-3" /> {tag}</span>)}
                </div>
              )}
            </div>

            {/* Comments */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-6"><MessageSquare className="w-5 h-5 text-gray-400" />Comments ({ticket.comments?.length || 0})</h3>
              <div className="space-y-4 mb-6">
                {(!ticket.comments || ticket.comments.length === 0) && <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first to respond.</p>}
                {ticket.comments?.map(comment => (
                  <div key={comment._id} className={`flex gap-3 ${comment.isInternal ? 'bg-amber-50/50 -mx-2 px-2 py-2 rounded-lg border border-amber-100' : ''}`}>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{comment.user.name.split(' ').map(n => n[0]).join('')}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-900">{comment.user.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 capitalize">{comment.user.role}</span>
                        {comment.isInternal && <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">Internal</span>}
                        <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddComment} className="border-t border-gray-100 pt-4">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{user?.name.split(' ').map(n => n[0]).join('')}</div>
                  <div className="flex-1">
                    <textarea value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Add a comment..." rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" disabled={sendingComment} />
                    <div className="flex justify-end mt-2">
                      <button type="submit" disabled={!commentText.trim() || sendingComment} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-40">
                        {sendingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {sendingComment ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">Ticket Details</h3>
              <div className="space-y-4">
                {[
                  { icon: User, label: 'Created By', value: ticket.createdBy.name },
                  { icon: User, label: 'Assigned To', value: ticket.assignedTo?.name || 'Unassigned' },
                  { icon: Building, label: 'Department', value: ticket.department },
                  { icon: Tag, label: 'Category', value: ticket.category },
                  { icon: Calendar, label: 'Created', value: formatDate(ticket.createdAt) },
                  { icon: Clock, label: 'Updated', value: formatDate(ticket.updatedAt) },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3"><item.icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-gray-500">{item.label}</p><p className="text-sm font-medium text-gray-900">{item.value}</p></div></div>
                ))}
              </div>
            </div>

            {isAdminOrAgent && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-900 text-sm mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  {ticket.status === 'open' && <button onClick={() => handleStatusChange('in-progress')} disabled={updatingStatus} className="w-full text-left px-3 py-2.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors disabled:opacity-50">{updatingStatus ? 'Updating...' : 'Start Working'}</button>}
                  {ticket.status === 'in-progress' && <button onClick={() => handleStatusChange('resolved')} disabled={updatingStatus} className="w-full text-left px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors disabled:opacity-50">{updatingStatus ? 'Updating...' : 'Mark Resolved'}</button>}
                  {ticket.status === 'resolved' && <button onClick={() => handleStatusChange('closed')} disabled={updatingStatus} className="w-full text-left px-3 py-2.5 bg-gray-50 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors disabled:opacity-50">{updatingStatus ? 'Updating...' : 'Close Ticket'}</button>}
                  {ticket.status !== 'open' && ticket.status !== 'closed' && <button onClick={() => handleStatusChange('open')} disabled={updatingStatus} className="w-full text-left px-3 py-2.5 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors disabled:opacity-50">{updatingStatus ? 'Updating...' : 'Reopen Ticket'}</button>}
                  {user?.role === 'admin' && <button onClick={() => setShowDeleteConfirm(true)} className="w-full text-left px-3 py-2.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete Ticket</button>}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">Activity</h3>
              <div className="space-y-3">
                {[
                  { action: 'Ticket created', time: ticket.createdAt, by: ticket.createdBy.name },
                  ...(ticket.assignedTo ? [{ action: `Assigned to ${ticket.assignedTo.name}`, time: ticket.createdAt, by: 'System' }] : []),
                  ...(ticket.status !== 'open' ? [{ action: `Status changed to ${ticket.status}`, time: ticket.updatedAt, by: 'Agent' }] : []),
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center"><div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5" />{i < 2 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}</div>
                    <div className="pb-3"><p className="text-xs font-medium text-gray-700">{item.action}</p><p className="text-[10px] text-gray-400 mt-0.5">{formatDate(item.time)} by {item.by}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Ticket?</h3>
            <p className="text-sm text-gray-500 mb-6">This action cannot be undone. Ticket {ticket.ticketId} and all its comments will be permanently deleted.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" disabled={deleting}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2">
                {deleting ? <><Loader2 className="w-4 h-4 animate-spin" /> Deleting...</> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketDetailPage;
