import React, { useState, useRef } from 'react';
import { Upload, X, CheckCircle } from 'lucide-react';

const DocumentUpload = ({ onUpload, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file) => {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Invalid file type. Please upload a PDF, DOC, DOCX, TXT, or CSV file.');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size too large. Please upload a file smaller than 10MB.');
      return;
    }

    setSelectedFile(file);
    setUploadStatus(null);
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploadStatus('uploading');
      await onUpload(selectedFile);
      setUploadStatus('success');
      setSelectedFile(null);
      
      // Reset status after 3 seconds
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (error) {
      setUploadStatus('error');
      console.error('Upload error:', error);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadStatus(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
    if (mimeType.includes('text') || mimeType.includes('csv')) return '📄';
    return '📁';
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Upload Your Documents
        </h2>
        <p className="text-gray-600 text-lg">
          Drag and drop your files here or click to browse. We support PDF, DOC, DOCX, TXT, and CSV files.
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileInputChange}
          accept=".pdf,.doc,.docx,.txt,.csv"
        />

        {!selectedFile ? (
          <div className="space-y-4">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-900">
                Drop your document here
              </p>
              <p className="text-gray-500 mt-1">
                or{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  browse files
                </button>
              </p>
            </div>
            <p className="text-sm text-gray-500">
              Maximum file size: 10MB
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <span className="text-4xl">{getFileIcon(selectedFile.type)}</span>
              <div className="text-left">
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3">
              <button
                onClick={handleUpload}
                disabled={isLoading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Uploading...' : 'Upload Document'}
              </button>
              <button
                onClick={removeFile}
                className="btn-secondary"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div className={`mt-6 p-4 rounded-lg ${
          uploadStatus === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : uploadStatus === 'error'
            ? 'bg-red-50 border border-red-200'
            : 'bg-blue-50 border border-blue-200'
        }`}>
          <div className="flex items-center space-x-3">
            {uploadStatus === 'success' && <CheckCircle className="h-5 w-5 text-green-600" />}
            {uploadStatus === 'error' && <X className="h-5 w-5 text-red-600" />}
            {uploadStatus === 'uploading' && (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            )}
            <span className={`font-medium ${
              uploadStatus === 'success' 
                ? 'text-green-800' 
                : uploadStatus === 'error'
                ? 'text-red-800'
                : 'text-blue-800'
            }`}>
              {uploadStatus === 'success' && 'Document uploaded successfully!'}
              {uploadStatus === 'error' && 'Upload failed. Please try again.'}
              {uploadStatus === 'uploading' && 'Uploading document...'}
            </span>
          </div>
        </div>
      )}

      {/* Supported Formats */}
      <div className="mt-8 text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-3">
          Supported File Formats
        </h3>
        <div className="flex flex-wrap justify-center gap-3">
          {['PDF', 'DOC', 'DOCX', 'TXT', 'CSV'].map((format) => (
            <span
              key={format}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium"
            >
              {format}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload; 