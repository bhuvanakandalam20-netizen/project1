import { useEffect, useState } from 'react';
import { Save, Loader2, User, Coins, Palette } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Toast } from '../components/common/Toast';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/apiClient';
import { CURRENCIES } from '../constants/domains';

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    default_currency: profile?.default_currency || 'INR',
    theme_preference: profile?.theme_preference || 'dark',
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        default_currency: profile.default_currency || 'INR',
        theme_preference: profile.theme_preference || 'dark',
      });
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.updateProfile(form);
      await refreshProfile();
      setToast({ type: 'success', message: 'Profile preferences saved.' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Could not update profile.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Account Settings</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your founder profile and default PitchCraft AI generation preferences.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card space-y-6 p-6 sm:p-8">
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
              <User className="h-3.5 w-3.5 text-violet-300" />
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address (Read-only)
            </label>
            <input
              type="email"
              readOnly
              value={user?.email || ''}
              className="glass-input cursor-not-allowed opacity-70"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
                <Coins className="h-3.5 w-3.5 text-amber-300" />
                Default Currency
              </label>
              <select
                value={form.default_currency}
                onChange={(e) =>
                  setForm((f) => ({ ...f, default_currency: e.target.value }))
                }
                className="glass-input"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-navy-900">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
                <Palette className="h-3.5 w-3.5 text-cyan-300" />
                Theme Preference
              </label>
              <select
                value={form.theme_preference}
                onChange={(e) =>
                  setForm((f) => ({ ...f, theme_preference: e.target.value }))
                }
                className="glass-input"
              >
                <option value="dark" className="bg-navy-900">
                  Dark Navy (Default)
                </option>
                <option value="light" className="bg-navy-900">
                  Light (Print-friendly)
                </option>
                <option value="system" className="bg-navy-900">
                  System Default
                </option>
              </select>
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-5">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Preferences
            </button>
          </div>
        </form>
      </div>

      <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
    </AppLayout>
  );
}
