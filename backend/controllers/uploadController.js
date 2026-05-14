const path = require('path');
const fs = require('fs');
const { ALLOWED_TYPES } = require('../middleware/upload');

/**
 * @desc    Upload file(s)
 * @route   POST /api/upload
 * @access  Private
 */
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const files = req.files || [req.file];

    const uploadedFiles = files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      url: `/uploads/${file.filename}`,
    }));

    res.status(201).json({
      success: true,
      data: uploadedFiles.length === 1 ? uploadedFiles[0] : uploadedFiles,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get/download file
 * @route   GET /api/upload/:filename
 * @access  Private
 */
const getFile = async (req, res, next) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(__dirname, '..', 'uploads', filename);

    // Check if file exists
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Send file
    res.sendFile(filepath);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete file
 * @route   DELETE /api/upload/:filename
 * @access  Private
 */
const deleteFile = async (req, res, next) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(__dirname, '..', 'uploads', filename);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, getFile, deleteFile };