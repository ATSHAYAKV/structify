import React, { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Avatar from '../components/common/Avatar';
import { HiOutlineUser, HiOutlineEnvelope, HiOutlineSwatch } from 'react-icons/hi2';
import API from '../api/axios';

/**
 * User Settings page
 */
const Settings = () => {
  const { user, updateUser } = useContext(AuthContext);
  const { theme, setTheme } = useContext(ThemeContext);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const themes = [
    { id: 'light', label: 'Light', icon: '☀️', description: 'Clean & bright' },
    { id: 'dark', label: 'Dark', icon: '🌙', description: 'Easy on eyes' },
    { id: 'pastel', label: 'Pastel', icon: '🌸', description: 'Soft & warm' },
    { id: 'retro', label: 'Retro', icon: '📻', description: 'Vintage vibes' },
  ];

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    try {
      const { data } = await API.put('/auth/profile', profileForm);
      updateUser(data.data);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
      setSuccess('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme); // This will save to backend automatically
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Settings</h1>

      {/* Profile section */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <HiOutlineUser className="w-5 h-5" /> Profile
        </h2>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-sm rounded-xl p-3 mb-4 ${success.includes('Failed') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}
          >
            {success}
          </motion.div>
        )}

        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Avatar name={user?.name} src={profileForm.avatar} size="xl" />
            <div>
              <p className="font-semibold text-gray-800">{user?.name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>

          <Input
            label="Display Name"
            icon={HiOutlineUser}
            value={profileForm.name}
            onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Your name"
          />

          <Input
            label="Avatar URL (optional)"
            icon={HiOutlineEnvelope}
            value={profileForm.avatar}
            onChange={(e) => setProfileForm(prev => ({ ...prev, avatar: e.target.value }))}
            placeholder="https://example.com/avatar.jpg"
          />

          <Button type="submit" isLoading={loading}>
            Save Changes
          </Button>
        </form>
      </Card>

      {/* Theme section */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <HiOutlineSwatch className="w-5 h-5" /> Theme
        </h2>
        <p className="text-sm text-gray-500 mb-4">Choose your preferred theme</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => handleThemeChange(t.id)}
              className={`
                p-4 rounded-xl border-2 transition-all text-center
                ${theme === t.id
                  ? 'border-primary-500 bg-primary-50 shadow-md scale-105'
                  : 'border-gray-100 hover:border-gray-200 bg-white'
                }
              `}
            >
              <span className="text-3xl block mb-2">{t.icon}</span>
              <span className="text-sm font-semibold text-gray-700 block">{t.label}</span>
              <span className="text-xs text-gray-400">{t.description}</span>
            </button>
          ))}
        </div>

        {/* Live preview indicator */}
        <div className="mt-4 p-3 rounded-xl bg-gray-50 text-center">
          <p className="text-xs text-gray-500">
            Current theme: <span className="font-semibold text-primary-600 capitalize">{theme}</span>
          </p>
        </div>
      </Card>

      {/* Account info */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Account</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">Email</span>
            <span className="text-gray-700">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">Role</span>
            <span className="text-gray-700 capitalize">{user?.role || 'User'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">Member since</span>
            <span className="text-gray-700">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Workspaces</span>
            <span className="text-gray-700">{user?.workspaces?.length || 0}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default Settings;