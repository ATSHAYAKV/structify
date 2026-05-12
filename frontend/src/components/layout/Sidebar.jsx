import React, { useContext, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineSquares2X2,
  HiOutlineCog6Tooth,
  HiOutlinePlus,
} from 'react-icons/hi2';
import { WorkspaceContext } from '../../context/WorkspaceContext';

/**
 * Sidebar navigation component
 */
const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { workspaces, fetchWorkspaces } = useContext(WorkspaceContext);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const navItems = [
    { path: '/dashboard', icon: HiOutlineSquares2X2, label: 'Dashboard' },
    { path: '/settings', icon: HiOutlineCog6Tooth, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        className={`
          fixed top-16 left-0 bottom-0 w-64 bg-white/70 backdrop-blur-xl 
          border-r border-gray-100 z-40
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full p-4">
          {/* Workspace section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Workspaces
              </h3>
              <button
                onClick={() => { navigate('/dashboard?create=true'); onClose(); }}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <HiOutlinePlus className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="space-y-1">
              {workspaces.slice(0, 5).map((ws) => (
                <Link
                  key={ws._id}
                  to={`/workspace/${ws._id}`}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                    transition-all duration-200
                    ${location.pathname.includes(ws._id)
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-lg">{ws.icon}</span>
                  <span className="truncate">{ws.name}</span>
                </Link>
              ))}
              {workspaces.length === 0 && (
                <p className="text-xs text-gray-400 px-3 py-2">No workspaces yet</p>
              )}
            </div>
          </div>

          {/* Navigation section */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Navigation
            </h3>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                    transition-all duration-200
                    ${isActive(item.path)
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Bottom branding */}
          <div className="mt-auto pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 px-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-bold text-[10px]">S</span>
              </div>
              <span className="text-xs text-gray-400">Structify v1.0</span>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;