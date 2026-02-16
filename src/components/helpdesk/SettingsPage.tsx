import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { User, Mail, Building, Shield, Save, Bell, Palette, Globe, Wifi, WifiOff, Loader2, Server } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { authAPI } from '@/lib/api';

const SettingsPage: React.FC = () => {
  const { user, apiMode, setApiMode, apiConnected } = useAppContext();
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', department: user?.department || 'Support' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    emailOnAssign: true, emailOnComment: true, emailOnStatusChange: false,
    browserNotifications: true, weeklyDigest: true,
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      if (apiMode === 'live') {
        await authAPI.updateProfile(profile);
        toast({ title: 'Profile Updated', description: 'Your profile has been saved to the server.' });
      } else {
        // Simulate save delay in demo mode
        await new Promise(r => setTimeout(r, 500));
        toast({ title: 'Profile Updated', description: 'Changes saved (demo mode).' });
      }
    } catch (err: any) {
      toast({ title: 'Failed to save', description: err.message, variant: 'destructive' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNotifications = () => {
    toast({ title: 'Notifications Updated', description: 'Your notification preferences have been saved.' });
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'connection', label: 'API Connection', icon: Server },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500">Manage your account preferences and API connection</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 px-6">
          <div className="flex gap-6 overflow-x-auto">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                <tab.icon className="w-4 h-4" />{tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6 max-w-lg">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">{user?.name.split(' ').map(n => n[0]).join('')}</div>
                <div>
                  <p className="font-semibold text-gray-900">{user?.name}</p>
                  <p className="text-sm text-gray-500 capitalize flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> {user?.role}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={savingProfile} /></div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={savingProfile} /></div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                <div className="relative"><Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><select value={profile.department} onChange={e => setProfile({ ...profile, department: e.target.value })} className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none" disabled={savingProfile}>
                  {['IT', 'HR', 'Finance', 'Operations', 'Support', 'Engineering'].map(d => <option key={d} value={d}>{d}</option>)}
                </select></div>
              </div>
              <button type="submit" disabled={savingProfile} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-60">
                {savingProfile ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </form>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-4 max-w-lg">
              <p className="text-sm text-gray-500 mb-6">Choose how you want to be notified about ticket updates.</p>
              {[
                { key: 'emailOnAssign', label: 'Email when assigned a ticket', desc: 'Get notified when a ticket is assigned to you' },
                { key: 'emailOnComment', label: 'Email on new comments', desc: 'Receive emails when someone comments on your tickets' },
                { key: 'emailOnStatusChange', label: 'Email on status changes', desc: 'Get notified when ticket status is updated' },
                { key: 'browserNotifications', label: 'Browser notifications', desc: 'Show desktop notifications for important updates' },
                { key: 'weeklyDigest', label: 'Weekly digest', desc: 'Receive a weekly summary of ticket activity' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div><p className="text-sm font-medium text-gray-900">{item.label}</p><p className="text-xs text-gray-500 mt-0.5">{item.desc}</p></div>
                  <button onClick={() => setNotifPrefs(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))} className={`w-11 h-6 rounded-full transition-colors relative ${notifPrefs[item.key as keyof typeof notifPrefs] ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute top-0.5 transition-transform ${notifPrefs[item.key as keyof typeof notifPrefs] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              ))}
              <button onClick={handleSaveNotifications} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 mt-4"><Save className="w-4 h-4" /> Save Preferences</button>
            </div>
          )}

          {/* API Connection Tab */}
          {activeTab === 'connection' && (
            <div className="space-y-6 max-w-lg">
              <div className="p-5 rounded-xl border-2 border-dashed border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {apiMode === 'live' && apiConnected ? <Wifi className="w-6 h-6 text-emerald-500" /> : apiMode === 'live' ? <WifiOff className="w-6 h-6 text-red-500" /> : <Server className="w-6 h-6 text-amber-500" />}
                    <div>
                      <p className="font-semibold text-gray-900">API Mode: <span className={apiMode === 'live' ? 'text-emerald-600' : 'text-amber-600'}>{apiMode.toUpperCase()}</span></p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {apiMode === 'live' ? (apiConnected ? 'Connected to backend server' : 'Backend server unreachable') : 'Using local mock data'}
                      </p>
                    </div>
                  </div>
                  <span className={`w-3 h-3 rounded-full ${apiMode === 'live' && apiConnected ? 'bg-emerald-500' : apiMode === 'live' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'}`} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setApiMode('demo')} className={`p-4 rounded-xl border-2 transition-all text-left ${apiMode === 'demo' ? 'border-amber-400 bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <p className="text-sm font-semibold text-gray-900">Demo Mode</p>
                    <p className="text-xs text-gray-500 mt-1">Mock data, no backend needed. Great for testing the UI.</p>
                  </button>
                  <button onClick={() => setApiMode('live')} className={`p-4 rounded-xl border-2 transition-all text-left ${apiMode === 'live' ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <p className="text-sm font-semibold text-gray-900">Live Mode</p>
                    <p className="text-xs text-gray-500 mt-1">Connects to Express.js backend API on port 5000.</p>
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Connection Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">API Base URL</span><code className="text-xs bg-gray-200 px-2 py-0.5 rounded">http://localhost:5000/api</code></div>
                  <div className="flex justify-between"><span className="text-gray-500">Poll Interval</span><span className="text-gray-700">30 seconds</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Request Timeout</span><span className="text-gray-700">15 seconds</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Max Retries</span><span className="text-gray-700">2</span></div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-sm text-blue-800 font-medium mb-1">How to switch to Live mode:</p>
                <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
                  <li>Start MongoDB: <code className="bg-blue-100 px-1 rounded">mongod</code></li>
                  <li>Navigate to backend: <code className="bg-blue-100 px-1 rounded">cd backend</code></li>
                  <li>Install deps: <code className="bg-blue-100 px-1 rounded">npm install</code></li>
                  <li>Copy env: <code className="bg-blue-100 px-1 rounded">cp .env.example .env</code></li>
                  <li>Seed data: <code className="bg-blue-100 px-1 rounded">npm run seed</code></li>
                  <li>Start server: <code className="bg-blue-100 px-1 rounded">npm run dev</code></li>
                  <li>Click "Live Mode" above</li>
                </ol>
              </div>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-6 max-w-lg">
              <p className="text-sm text-gray-500 mb-4">Customize the look and feel of your helpdesk.</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Light', active: true, preview: 'bg-white border-2 border-blue-500' },
                    { label: 'Dark', active: false, preview: 'bg-gray-800 border-2 border-gray-600' },
                    { label: 'System', active: false, preview: 'bg-gradient-to-r from-white to-gray-800 border-2 border-gray-300' },
                  ].map(theme => (
                    <button key={theme.label} className={`p-3 rounded-xl border-2 transition-all ${theme.active ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className={`w-full h-12 rounded-lg mb-2 ${theme.preview}`} /><p className="text-xs font-medium text-gray-700">{theme.label}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Language</label>
                <div className="relative"><Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><select className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none">
                  <option>English (US)</option><option>Spanish</option><option>French</option><option>German</option>
                </select></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
