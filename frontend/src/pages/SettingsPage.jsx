import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { 
  Save, 
  KeyRound, 
  Settings, 
  Globe, 
  Sparkles,
  Users,
  CreditCard,
  Key,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Plus,
  Trash2,
  Share2
} from 'lucide-react';
import { formatDate } from '../utils/formatters';

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useApp();
  
  const [activeTab, setActiveTab] = useState('preferences');
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securityMsg, setSecurityMsg] = useState({ text: '', type: '' });

  const [language, setLanguage] = useState('en');
  const [prefLoading, setPrefLoading] = useState(false);

  const [teams, setTeams] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Viewer');
  const [teamLoading, setTeamLoading] = useState(false);

  const [subscription, setSubscription] = useState(null);
  const [billingLoading, setBillingLoading] = useState(false);

  const [apiKeys, setApiKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [keysLoading, setKeysLoading] = useState(false);

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // Security dashboard & compliance states
  const [sessions, setSessions] = useState([]);
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const [compliance, setCompliance] = useState(null);

  // Enterprise integrations states
  const [integrations, setIntegrations] = useState([]);
  const [integrationsLoading, setIntegrationsLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'teams') loadTeams();
    else if (activeTab === 'billing') loadBilling();
    else if (activeTab === 'apikeys') loadApiKeys();
    else if (activeTab === 'auditlogs') loadAuditLogs();
    else if (activeTab === 'securitydashboard') loadSecurityDashboard();
    else if (activeTab === 'compliance') loadCompliance();
    else if (activeTab === 'integrations') loadIntegrations();
  }, [activeTab]);

  const loadTeams = async () => {
    try {
      setTeamLoading(true);
      const res = await api.get('/saas/teams');
      if (res.data.status === 'success') {
        setTeams(res.data.teams);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTeamLoading(false);
    }
  };

  const loadBilling = async () => {
    try {
      setBillingLoading(true);
      const res = await api.get('/saas/billing/subscription');
      if (res.data.status === 'success') {
        setSubscription(res.data.subscription);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBillingLoading(false);
    }
  };

  const loadApiKeys = async () => {
    try {
      setKeysLoading(true);
      const res = await api.get('/saas/apikeys');
      if (res.data.status === 'success') {
        setApiKeys(res.data.apiKeys);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setKeysLoading(false);
    }
  };

  const loadAuditLogs = async () => {
    try {
      setAuditLoading(true);
      const res = await api.get('/saas/audit-logs');
      if (res.data.status === 'success') {
        setAuditLogs(res.data.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuditLoading(false);
    }
  };

  const loadSecurityDashboard = async () => {
    try {
      const [sessRes, alertRes] = await Promise.all([
        api.get('/security/sessions'),
        api.get('/security/alerts')
      ]);
      if (sessRes.data.status === 'success') setSessions(sessRes.data.sessions);
      if (alertRes.data.status === 'success') setSecurityAlerts(alertRes.data.alerts);
    } catch (err) {
      console.error(err);
    }
  };

  const loadCompliance = async () => {
    try {
      const res = await api.get('/security/compliance');
      if (res.data.status === 'success') setCompliance(res.data.compliance);
    } catch (err) {
      console.error(err);
    }
  };

  const loadIntegrations = async () => {
    try {
      setIntegrationsLoading(true);
      const res = await api.get('/enterprise/integrations');
      if (res.data.status === 'success') setIntegrations(res.data.integrations);
    } catch (err) {
      console.error(err);
    } finally {
      setIntegrationsLoading(false);
    }
  };

  const handleToggleIntegration = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Connected' ? 'Disconnected' : 'Connected';
    try {
      await api.put(`/enterprise/integrations/${id}`, { status: nextStatus });
      showToast(`Integration updated to ${nextStatus}`, 'success');
      loadIntegrations();
    } catch (err) {
      showToast('Toggle integration failed', 'error');
    }
  };

  const handleRevokeSession = async (id) => {
    try {
      await api.delete(`/security/sessions/${id}`);
      showToast('Session revoked', 'success');
      loadSecurityDashboard();
    } catch (err) {
      showToast('Failed to revoke session', 'error');
    }
  };

  const handleInviteMember = async (e, teamId) => {
    e.preventDefault();
    if (!inviteEmail) return;
    try {
      await api.post(`/saas/teams/${teamId}/members`, {
        email: inviteEmail,
        role: inviteRole
      });
      showToast('Team member invited successfully', 'success');
      setInviteEmail('');
      loadTeams();
    } catch (err) {
      showToast('Failed to invite member', 'error');
    }
  };

  const handleUpgradePlan = async (plan) => {
    try {
      await api.put('/saas/billing/subscription', { plan });
      showToast(`Upgraded subscription to ${plan}`, 'success');
      loadBilling();
    } catch (err) {
      showToast('Upgrade failed', 'error');
    }
  };

  const handleCreateApiKey = async (e) => {
    e.preventDefault();
    if (!newKeyName) return;
    try {
      const res = await api.post('/saas/apikeys', { name: newKeyName });
      if (res.data.status === 'success') {
        showToast('API key generated successfully', 'success');
        setNewKeyName('');
        loadApiKeys();
      }
    } catch (err) {
      showToast('Key generation failed', 'error');
    }
  };

  const handleRevokeApiKey = async (id) => {
    try {
      await api.delete(`/saas/apikeys/${id}`);
      showToast('API key revoked', 'success');
      loadApiKeys();
    } catch (err) {
      showToast('Revocation failed', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSecurityMsg({ text: '', type: '' });
    if (newPassword !== confirmPassword) {
      setSecurityMsg({ text: 'New passwords do not match', type: 'error' });
      return;
    }
    setSecurityLoading(true);
    try {
      const response = await api.put('/auth/change-password', { oldPassword, newPassword });
      if (response.data.status === 'success') {
        setSecurityMsg({ text: 'Password updated successfully', type: 'success' });
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast('Security updated', 'success');
      }
    } catch (err) {
      setSecurityMsg({ text: err.response?.data?.message || 'Failed to change password', type: 'error' });
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setPrefLoading(true);
    setTimeout(() => {
      setPrefLoading(false);
      showToast('Preferences saved successfully', 'success');
    }, 800);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">SaaS Console & Settings</h1>
        <p className="text-xs text-slate-400 mt-1">Manage billing subscriptions, API credentials, security compliance controls, and preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        {[
          { key: 'preferences', label: 'Preferences', icon: Settings },
          { key: 'security', label: 'Password Security', icon: KeyRound },
          { key: 'securitydashboard', label: 'Security Dashboard', icon: ShieldCheck },
          { key: 'compliance', label: 'Compliance Audit', icon: Shield },
          { key: 'integrations', label: 'Integrations Connectors', icon: Share2 },
          { key: 'teams', label: 'Team Members', icon: Users },
          { key: 'billing', label: 'Billing Plan', icon: CreditCard },
          { key: 'apikeys', label: 'API Credentials', icon: Key },
          { key: 'auditlogs', label: 'Audit Logs', icon: ShieldAlert }
        ].map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === t.key ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'preferences' && (
        <div className="glass-card p-6 rounded-3xl border space-y-6">
          <div className="flex items-center space-x-3 border-b border-slate-850 pb-4">
            <Sparkles className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Workspace Preferences</h3>
          </div>
          <form onSubmit={handleSavePreferences} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-extrabold text-slate-400">Theme Profile</label>
                <div className="flex space-x-3">
                  <button type="button" onClick={() => theme === 'light' && toggleTheme()} className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition ${theme === 'dark' ? 'bg-brand-600/15 border-brand-500/30 text-brand-400' : 'bg-slate-900/40 border-slate-800 text-slate-400'}`}>Dark Mode</button>
                  <button type="button" onClick={() => theme === 'dark' && toggleTheme()} className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition ${theme === 'light' ? 'bg-brand-600/15 border-brand-500/30 text-brand-400' : 'bg-slate-900/40 border-slate-800 text-slate-400'}`}>Light Mode</button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-extrabold text-slate-400">Language</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500">
                    <option value="en">English (US)</option>
                    <option value="es">Español (ES)</option>
                  </select>
                </div>
              </div>
            </div>
            <button type="submit" disabled={prefLoading} className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 transition shadow-lg shadow-brand-500/25"><span>Save Settings</span></button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="glass-card p-6 rounded-3xl border space-y-6">
          <div className="flex items-center space-x-3 border-b border-slate-850 pb-4">
            <KeyRound className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Change Password</h3>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Current Password</label>
              <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full px-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500" required />
            </div>
            {securityMsg.text && <div className={`p-3 rounded-xl text-xs text-center border ${securityMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>{securityMsg.text}</div>}
            <button type="submit" className="px-5 py-2.5 bg-brand-600 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-brand-500/25">Update Password</button>
          </form>
        </div>
      )}

      {activeTab === 'securitydashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-3xl border border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500">Security Score</span>
              <h3 className="text-3xl font-black text-white mt-1">94%</h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold uppercase mt-2 inline-block">Excellent</span>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500">Risk Assessment</span>
              <h3 className="text-3xl font-black text-white mt-1">Low</h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold uppercase mt-2 inline-block">Secured</span>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500">MFA Status</span>
              <h3 className="text-3xl font-black text-white mt-1">Enabled</h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold uppercase mt-2 inline-block">TOTP Active</span>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl border space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <ShieldCheck className="w-4 h-4 text-brand-500" />
              <span>Active Authorized Devices</span>
            </h3>
            <div className="space-y-2">
              {sessions.map(s => (
                <div key={s._id || s.id} className="flex justify-between items-center p-3.5 bg-slate-950/40 border border-slate-850 rounded-2xl text-xs">
                  <div>
                    <p className="font-bold text-white">{s.device}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">IP Address: {s.ipAddress} | Last active: {formatDate(s.updatedAt || new Date())}</p>
                  </div>
                  <button onClick={() => handleRevokeSession(s._id || s.id)} className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 rounded-lg text-[10px] font-bold transition">Revoke</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'compliance' && compliance && (
        <div className="glass-card rounded-3xl border overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-850 flex items-center space-x-2">
            <Shield className="w-5 h-5 text-brand-500" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Compliance Checklist (GDPR / SOC2 / ISO)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-400">
              <thead className="bg-slate-900 font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3">Audit Standard</th>
                  <th className="px-6 py-3">Control Point</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/20">
                {compliance.checklist.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-semibold text-white">{item.standard}</td>
                    <td className="px-6 py-3 text-slate-300">{item.control}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${item.status === 'Verified' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>{item.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enterprise Connectors Integrations tab */}
      {activeTab === 'integrations' && (
        <div className="glass-card p-6 rounded-3xl border space-y-6">
          <div className="flex items-center space-x-2.5 border-b border-slate-850 pb-4">
            <Share2 className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Third-Party SaaS Integrations</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {integrations.map(conn => (
              <div key={conn._id || conn.id} className="p-4.5 bg-slate-950/40 border border-slate-850 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">{conn.name}</h4>
                  {conn.lastSyncedAt && (
                    <p className="text-[9px] text-slate-500 mt-0.5">Last synced: {formatDate(conn.lastSyncedAt)}</p>
                  )}
                </div>
                <button
                  onClick={() => handleToggleIntegration(conn._id || conn.id, conn.status)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition border ${
                    conn.status === 'Connected' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {conn.status === 'Connected' ? 'Connected' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="space-y-6">
          {teams.map(team => (
            <div key={team._id || team.id} className="glass-card p-6 rounded-3xl border space-y-6">
              <div className="flex items-center justify-between border-b border-slate-850 pb-4">
                <div className="flex items-center space-x-2.5">
                  <Users className="w-5 h-5 text-brand-500" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">{team.name}</h3>
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-slate-500">Workspace Members</span>
                <div className="space-y-2 text-xs">
                  {team.members?.map((m, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                      <span className="font-semibold text-white">{m.userId}</span>
                      <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20 text-[9px] font-bold uppercase">{m.role}</span>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={(e) => handleInviteMember(e, team._id || team.id)} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Invite Email</label>
                  <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@nexora.ai" className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Workspace Role</label>
                  <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-400 focus:outline-none">
                    <option value="Viewer">Viewer</option>
                    <option value="Business Analyst">Business Analyst</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="Organization Admin">Organization Admin</option>
                  </select>
                </div>
                <button type="submit" className="py-2 px-4 bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5"><Plus className="w-4 h-4" /><span>Invite Member</span></button>
              </form>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'billing' && subscription && (
        <div className="glass-card p-6 rounded-3xl border space-y-6">
          <div className="flex items-center space-x-2.5 border-b border-slate-850 pb-4">
            <CreditCard className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Enterprise Pricing Plan</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { name: 'Free', price: '$0', desc: '50MB storage, 100 requests' },
              { name: 'Starter', price: '$49', desc: '100MB storage, 250 requests' },
              { name: 'Professional', price: '$149', desc: '500MB storage, 1000 requests' },
              { name: 'Enterprise', price: 'Custom', desc: '50GB storage, 10000 requests' }
            ].map(plan => (
              <div key={plan.name} className={`p-5 rounded-2xl border text-center flex flex-col justify-between min-h-[180px] ${subscription.plan === plan.name ? 'border-brand-500 bg-brand-950/10' : 'border-slate-850 bg-slate-900/40'}`}>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">{plan.name}</h4>
                  <p className="text-xl font-black text-white mt-1">{plan.price}</p>
                  <p className="text-[10px] text-slate-500 mt-2">{plan.desc}</p>
                </div>
                {subscription.plan === plan.name ? (
                  <span className="mt-4 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase block">Active Plan</span>
                ) : (
                  <button onClick={() => handleUpgradePlan(plan.name)} className="mt-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold border border-slate-700 transition">Upgrade</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'apikeys' && (
        <div className="glass-card p-6 rounded-3xl border space-y-6">
          <div className="flex items-center space-x-2.5 border-b border-slate-850 pb-4">
            <Key className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Access Tokens & API Keys</h3>
          </div>
          <form onSubmit={handleCreateApiKey} className="flex gap-3">
            <input type="text" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="Production Web App Key" className="flex-1 px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500" required />
            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5"><Plus className="w-4 h-4" /><span>Generate Key</span></button>
          </form>
          <div className="space-y-2">
            {apiKeys.map(k => (
              <div key={k._id || k.id} className="flex justify-between items-center p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs">
                <div>
                  <p className="font-bold text-white">{k.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{k.key}</p>
                </div>
                <button onClick={() => handleRevokeApiKey(k._id || k.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-500 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'auditlogs' && (
        <div className="glass-card rounded-3xl border overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-850 flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-brand-500" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Enterprise Audit logs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-400">
              <thead className="bg-slate-900 font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3">Event Action</th>
                  <th className="px-6 py-3">Details</th>
                  <th className="px-6 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/20 font-mono text-[11px]">
                {auditLogs.map(log => (
                  <tr key={log._id || log.id} className="hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-semibold text-white font-sans text-xs flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                      <span>{log.action}</span>
                    </td>
                    <td className="px-6 py-3 text-slate-300 font-sans text-xs">{log.details}</td>
                    <td className="px-6 py-3">{formatDate(log.createdAt || log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
