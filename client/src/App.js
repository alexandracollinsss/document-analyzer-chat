import React, { useState, useEffect } from 'react';
import DocumentUpload from './components/DocumentUpload';
import DocumentList from './components/DocumentList';
import ChatInterface from './components/ChatInterface';
import DocumentEditor from './components/DocumentEditor';
import { Upload, MessageSquare, FileText, Edit3 } from 'lucide-react';

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [activeTab, setActiveTab] = useState('upload');
  const [isLoading, setIsLoading] = useState(false);
  const [workingContent, setWorkingContent] = useState('');

  // Fetch documents on component mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleDocumentUpload = async (file) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        await fetchDocuments();
        setActiveTab('documents');
      } else {
        const error = await response.json();
        alert(`Upload failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentDelete = async (documentId) => {
    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchDocuments();
        // Remove from selected documents if it was selected
        setSelectedDocuments(prev => prev.filter(id => id !== documentId));
      } else {
        alert('Failed to delete document');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete document');
    }
  };

  const handleDocumentSelect = (documentId) => {
    setSelectedDocuments(prev => {
      if (prev.includes(documentId)) {
        return prev.filter(id => id !== documentId);
      } else {
        return [...prev, documentId];
      }
    });
  };

  const tabs = [
    { id: 'upload', label: 'Upload Documents', icon: Upload },
    { id: 'documents', label: 'Document Library', icon: FileText },
    { id: 'chat', label: 'AI Chat & Reports', icon: MessageSquare },
    { id: 'editor', label: 'Document Editor', icon: Edit3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Document Analyzer
              </h1>
              <span className="ml-3 px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded-full">
                AI-Powered
              </span>
            </div>
            <div className="text-sm text-gray-500">
              Upload • Analyze • Generate Reports
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
              <span>Processing...</span>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <DocumentUpload onUpload={handleDocumentUpload} isLoading={isLoading} />
        )}

        {activeTab === 'documents' && (
          <DocumentList
            documents={documents}
            selectedDocuments={selectedDocuments}
            onDocumentSelect={handleDocumentSelect}
            onDocumentDelete={handleDocumentDelete}
          />
        )}

        {activeTab === 'chat' && (
          <ChatInterface
            selectedDocuments={selectedDocuments}
            documents={documents}
            workingContent={workingContent}
            onApplyEdit={(revised) => setWorkingContent(revised)}
          />
        )}

        {activeTab === 'editor' && (
          <DocumentEditor
            selectedDocuments={selectedDocuments}
            documents={documents}
            workingContent={workingContent}
            onChangeWorkingContent={setWorkingContent}
          />
        )}

        {/* Sync workingContent with editor: initialize from selected docs if empty */}
        {activeTab === 'documents' && workingContent === '' && selectedDocuments.length > 0 && (
          <></>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>Document Analyzer with ChatGPT Integration</p>
            <p className="mt-1">Powered by OpenAI GPT-3.5 Turbo</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App; 