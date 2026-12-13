import { useState } from 'react';
import { changeAdminPassword } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await changeAdminPassword(currentPassword, newPassword);
      showToast(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update password'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Settings" subtitle="Admin profile, security, and platform info">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-3">
          <h2 className="text-sm font-semibold text-[#FAFAFA]">Admin Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#A1A1AA]">Name</p>
              <p className="text-[#FAFAFA] font-medium mt-0.5">{user?.name}</p>
            </div>
            <div>
              <p className="text-[#A1A1AA]">Email</p>
              <p className="text-[#FAFAFA] font-medium mt-0.5">{user?.email}</p>
            </div>
            <div>
              <p className="text-[#A1A1AA]">Role</p>
              <p className="text-[#A78BFA] font-semibold mt-0.5">{user?.role}</p>
            </div>
            <div>
              <p className="text-[#A1A1AA]">Platform</p>
              <p className="text-[#FAFAFA] font-medium mt-0.5">VENUZA Event Ticketing</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handlePasswordChange}
          className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#FAFAFA]">Change Password</h2>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              New Password (min 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
