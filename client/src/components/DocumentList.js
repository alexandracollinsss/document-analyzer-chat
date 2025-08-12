import React from 'react';
import { FileText, Trash2, CheckCircle, Calendar, HardDrive } from 'lucide-react';

const DocumentList = ({ 
  documents, 
  selectedDocuments, 
  onDocumentSelect, 
  onDocumentDelete 
}) => {
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'txt':
        return '📄';
      case 'csv':
        return '📊';
      default:
        return '📁';
    }
  };

  const getFileType = (filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'PDF Document';
      case 'doc':
        return 'Word Document';
      case 'docx':
        return 'Word Document';
      case 'txt':
        return 'Text File';
      case 'csv':
        return 'CSV File';
      default:
        return 'Document';
    }
  };

  if (documents.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-16 w-16 text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No documents uploaded yet
        </h3>
        <p className="text-gray-500">
          Upload some documents to get started with analysis and report generation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Document Library
          </h2>
          <p className="text-gray-600 mt-1">
            {documents.length} document{documents.length !== 1 ? 's' : ''} uploaded
          </p>
        </div>
        {selectedDocuments.length > 0 && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>{selectedDocuments.length} document{selectedDocuments.length !== 1 ? 's' : ''} selected for chat context</span>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {documents.map((document) => {
          const isSelected = selectedDocuments.includes(document.id);
          
          return (
            <div
              key={document.id}
              className={`card cursor-pointer transition-all duration-200 hover:shadow-md ${
                isSelected 
                  ? 'ring-2 ring-primary-500 bg-primary-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => onDocumentSelect(document.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <span className="text-3xl">{getFileIcon(document.filename)}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-gray-900 truncate">
                      {document.filename}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {getFileType(document.filename)}
                    </p>
                  </div>
                </div>
                
                {isSelected && (
                  <CheckCircle className="h-5 w-5 text-primary-600 flex-shrink-0" />
                )}
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center text-sm text-gray-500">
                  <HardDrive className="h-4 w-4 mr-2" />
                  <span>{formatFileSize(document.size)}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>{formatDate(document.uploadDate)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDocumentSelect(document.id);
                  }}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    isSelected
                      ? 'text-primary-700 hover:text-primary-800'
                      : 'text-primary-600 hover:text-primary-700'
                  }`}
                >
                  {isSelected ? 'Deselect' : 'Select for Chat'}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Are you sure you want to delete "${document.filename}"?`)) {
                      onDocumentDelete(document.id);
                    }
                  }}
                  className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedDocuments.length > 0 && (
        <div className="mt-8 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-5 w-5 text-primary-600" />
            <div>
              <h3 className="font-medium text-primary-900">
                Documents Selected for Chat Context
              </h3>
              <p className="text-sm text-primary-700 mt-1">
                These documents will be used to provide context when chatting with the AI assistant.
                Switch to the "AI Chat & Reports" tab to start analyzing your documents.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentList; 