import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineArrowUpTray, HiOutlineXMark, HiOutlineDocumentText, HiOutlinePhoto, HiOutlineVideoCamera } from 'react-icons/hi2';
import API from '../../api/axios';

const FileUpload = ({ onUpload, multiple = false, accept = '*' }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    const oversized = selectedFiles.filter(f => f.size > 10 * 1024 * 1024);
    if (oversized.length > 0) {
      setError('Files must be under 10MB');
      return;
    }

    setError('');
    setFiles(prev => multiple ? [...prev, ...selectedFiles] : selectedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setError('');

    const formData = new FormData();

    if (multiple && files.length > 1) {
      files.forEach(file => formData.append('files', file));
    } else {
      formData.append('file', files[0]);
    }

    try {
      const endpoint = multiple && files.length > 1 ? '/upload/multiple' : '/upload';
      const { data } = await API.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const result = Array.isArray(data.data) ? data.data : [data.data];
      setUploadedFiles(prev => [...prev, ...result]);
      setFiles([]);

      if (onUpload) onUpload(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeUploaded = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const getFileIcon = (type) => {
    if (type?.startsWith('image/')) return <HiOutlinePhoto className="w-5 h-5 text-blue-500" />;
    if (type?.startsWith('video/')) return <HiOutlineVideoCamera className="w-5 h-5 text-purple-500" />;
    return <HiOutlineDocumentText className="w-5 h-5 text-gray-500" />;
  };

  return (
    <div className="space-y-3">
      {/* Upload Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-primary-300 rounded-xl p-6 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 transition-all group bg-primary-50/20"
      >
        <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-200 transition-colors">
          <HiOutlineArrowUpTray className="w-6 h-6 text-primary-600" />
        </div>
        <p className="text-sm text-gray-700 font-semibold">
          Click to upload {multiple ? 'files' : 'a file'}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Max 10MB per file
        </p>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          multiple={multiple}
          accept={accept}
          className="hidden"
        />
      </div>

      {/* Error */}
      {error && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-500 bg-red-50 p-2 rounded-lg">
          {error}
        </motion.p>
      )}

      {/* Selected Files */}
      <AnimatePresence>
        {files.map((file, index) => (
          <motion.div
            key={`pending-${index}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
          >
            {getFileIcon(file.type)}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 truncate">{file.name}</p>
              <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); removeFile(index); }}
              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            >
              <HiOutlineXMark className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Upload Button */}
      {files.length > 0 && (
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleUpload}
          disabled={uploading}
          className="w-full py-2.5 bg-primary-500 text-white rounded-xl font-medium text-sm hover:bg-primary-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Uploading...
            </>
          ) : (
            <>
              <HiOutlineArrowUpTray className="w-4 h-4" />
              Upload {files.length} file{files.length > 1 ? 's' : ''}
            </>
          )}
        </motion.button>
      )}

      {/* Uploaded Files */}
      <AnimatePresence>
        {uploadedFiles.map((file, index) => (
          <motion.div
            key={`uploaded-${index}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-100"
          >
            <span className="text-lg">✅</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-green-800 truncate font-medium">{file.originalName}</p>
              <p className="text-xs text-green-600">Uploaded • {formatSize(file.size)}</p>
            </div>
            <a
              href={`http://localhost:5000/uploads/${file.filename}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary-600 hover:underline font-medium px-2 py-1 hover:bg-primary-50 rounded-lg transition-colors"
            >
              View
            </a>
            <button
              onClick={() => removeUploaded(index)}
              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            >
              <HiOutlineXMark className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default FileUpload;