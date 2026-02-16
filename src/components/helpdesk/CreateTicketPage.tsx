import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { ArrowLeft, Send, Tag, X, AlertTriangle, Info, AlertCircle, Zap, Loader2 } from 'lucide-react';

const CreateTicketPage: React.FC = () => {
  const { createTicket, setCurrentPage, user } = useAppContext();
  const [form, setForm] = useState({ title: '', description: '', category: 'Software', priority: 'medium', department: user?.department || 'IT', tags: [] as string[] });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const categories = ['Hardware', 'Software', 'Network', 'Email', 'Account Access', 'Security', 'Database', 'Other'];
  const departments = ['IT', 'HR', 'Finance', 'Operations', 'Support', 'Engineering'];
  const priorityOptions = [
    { value: 'low', label: 'Low', icon: Info, color: 'border-green-300 bg-green-50 text-green-700', desc: 'Minor issue, no rush' },
    { value: 'medium', label: 'Medium', icon: AlertCircle, color: 'border-yellow-300 bg-yellow-50 text-yellow-700', desc: 'Normal priority' },
    { value: 'high', label: 'High', icon: AlertTriangle, color: 'border-orange-300 bg-orange-50 text-orange-700', desc: 'Needs attention soon' },
    { value: 'critical', label: 'Critical', icon: Zap, color: 'border-red-300 bg-red-50 text-red-700', desc: 'Urgent, blocking work' },
  ];

  const addTag = () => { const tag = tagInput.trim().toLowerCase(); if (tag && !form.tags.includes(tag) && form.tags.length < 5) { setForm({ ...form, tags: [...form.tags, tag] }); setTagInput(''); } };
  const removeTag = (tag: string) => setForm({ ...form, tags: form.tags.filter(t => t !== tag) });

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    else if (form.title.length < 10) errs.title = 'Title must be at least 10 characters';
    if (!form.description.trim()) errs.description = 'Description is required';
    else if (form.description.length < 20) errs.description = 'Please provide more detail (at least 20 characters)';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try { await createTicket(form); } catch { /* toast handled in context */ } finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => setCurrentPage('tickets')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"><ArrowLeft className="w-4 h-4" /> Back to Tickets</button>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
          <h2 className="text-xl font-bold text-white">Create New Ticket</h2>
          <p className="text-blue-100 text-sm mt-1">Submit a support request and our team will assist you</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ticket Title *</label>
            <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Brief summary of the issue..." className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${errors.title ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} disabled={submitting} />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Provide detailed information about the issue..." rows={6} className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none ${errors.description ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} disabled={submitting} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            <p className="text-xs text-gray-400 mt-1">{form.description.length}/5000 characters</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none" disabled={submitting}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none" disabled={submitting}>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Priority Level *</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {priorityOptions.map(opt => (
                <button key={opt.value} type="button" onClick={() => !submitting && setForm({ ...form, priority: opt.value })} className={`p-3 rounded-xl border-2 transition-all text-left ${form.priority === opt.value ? opt.color + ' ring-2 ring-offset-1 ring-current' : 'border-gray-200 hover:border-gray-300 bg-white'} ${submitting ? 'opacity-60' : ''}`}>
                  <opt.icon className="w-5 h-5 mb-1.5" /><p className="text-sm font-semibold">{opt.label}</p><p className="text-[10px] opacity-70 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tags (optional)</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {form.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                  <Tag className="w-3 h-3" />{tag}<button type="button" onClick={() => removeTag(tag)} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} placeholder="Add a tag and press Enter..." className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={submitting} />
              <button type="button" onClick={addTag} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 transition-colors" disabled={submitting}>Add</button>
            </div>
            <p className="text-xs text-gray-400 mt-1">{form.tags.length}/5 tags</p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <button type="button" onClick={() => setCurrentPage('tickets')} className="px-6 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium" disabled={submitting}>Cancel</button>
            <button type="submit" disabled={submitting} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-2.5 rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-60">
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit Ticket</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicketPage;
