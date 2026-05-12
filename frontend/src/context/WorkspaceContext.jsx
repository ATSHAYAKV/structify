import React, { createContext, useState, useContext, useCallback } from 'react';
import API from '../api/axios';
import { AuthContext } from './AuthContext';

export const WorkspaceContext = createContext();

/**
 * WorkspaceProvider - manages workspace state
 */
export const WorkspaceProvider = ({ children }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useContext(AuthContext);

  /**
   * Fetch all workspaces
   */
  const fetchWorkspaces = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const { data } = await API.get('/workspaces');
      setWorkspaces(data.data);
    } catch (error) {
      console.error('Failed to fetch workspaces:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  /**
   * Fetch single workspace
   */
  const fetchWorkspace = async (id) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/workspaces/${id}`);
      setCurrentWorkspace(data.data);
      return data.data;
    } catch (error) {
      console.error('Failed to fetch workspace:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create new workspace
   */
  const createWorkspace = async (workspaceData) => {
    const { data } = await API.post('/workspaces', workspaceData);
    setWorkspaces(prev => [data.data, ...prev]);
    return data.data;
  };

  /**
   * Join workspace by invite code
   */
  const joinWorkspace = async (inviteCode) => {
    const { data } = await API.post('/workspaces/join', { inviteCode });
    setWorkspaces(prev => [data.data, ...prev]);
    return data.data;
  };

  const value = {
    workspaces,
    currentWorkspace,
    loading,
    fetchWorkspaces,
    fetchWorkspace,
    createWorkspace,
    joinWorkspace,
    setCurrentWorkspace
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
};