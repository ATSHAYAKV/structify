import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineDocumentText, HiOutlinePhoto, HiOutlineVideoCamera, HiOutlineArrowDownTray } from 'react-icons/hi2';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import API from '../../api/axios';

const FilesCard = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const { data } = await API.get('/upload/all');
      setFiles(data.data || []);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type) => {
    if (type?.startsWith('image/')) return <HiOutlinePhoto className="w-5 h-5 text-blue-500" />;
    if (type?.startsWith('video/')) return <HiOutlineVideoCamera className="w-5 h-5 text-purple-500" />;
    return <HiOutlineDocumentText className="w-5 h-5 text-gray-500" />;
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <Card>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📁 All Files</h3>
        <div className="flex justify-center py-8"><Spinner size="md" /></div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">📁 All Files</h3>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{files.length} files</span>
      </div>

      {files.length === 0 ? (
        <div className="text-center py-8">
          <span className="text-4xl block mb-2">📂</span>
          <p className="text-sm text-gray-500">No files uploaded yet</p>
          <p className="text-xs text-gray-400 mt-1">Upload files when creating or editing tasks</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {files.map((file, i) => (
            <motion.a
              key={`${file.filename}-${i}`}
              href={`http://localhost:5000${file.url}`}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-50 group"
            >
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                {getFileIcon(file.mimetype)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate group-hover:text-primary-600 transition-colors">
                  {file.originalName}
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                  <span>{formatSize(file.size)}</span>
                  <span>•</span>
                  <span>{file.workspaceIcon} {file.workspaceName}</span>
                  <span>•</span>
                  <span>{formatDate(file.uploadedAt)}</span>
                </div>
              </div>
              <HiOutlineArrowDownTray className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
            </motion.a>
          ))}
        </div>
      )}
    </Card>
  );
};

export default FilesCard;