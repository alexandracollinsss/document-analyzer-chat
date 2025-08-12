import React, { useState, useRef, useEffect } from 'react';
import { 
  Save, 
  Download, 
  FileText, 
  FileDown, 
  Bot, 
  Edit3, 
  Sparkles,
  Copy,
  Check,
  RotateCcw
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const DocumentEditor = ({ selectedDocuments, documents, workingContent, onChangeWorkingContent }) => {
  const [content, setContent] = useState('');
  const [documentTitle, setDocumentTitle] = useState('Untitled Document');
  const [isEditing, setIsEditing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [copiedText, setCopiedText] = useState(null);
  const editorRef = useRef(null);

  // Initialize with content from selected documents
  useEffect(() => {
    if (selectedDocuments.length > 0) {
      const selectedDocs = documents.filter(doc => selectedDocuments.includes(doc.id));
      const combinedContent = selectedDocs.map(doc => 
        `# ${doc.filename}\n\n${doc.content}\n\n---\n\n`
      ).join('');
      setContent(combinedContent);
      setDocumentTitle(`Analysis of ${selectedDocs.length} Document${selectedDocs.length !== 1 ? 's' : ''}`);
    }
  }, [selectedDocuments, documents]);

  const handleContentChange = (e) => {
    setContent(e.target.value);
    onChangeWorkingContent?.(e.target.value);
  };

  const handleTitleChange = (e) => {
    setDocumentTitle(e.target.value);
  };

  const toggleEditing = () => {
    setIsEditing(!isEditing);
  };

  const saveDocument = () => {
    const dataStr = JSON.stringify({
      title: documentTitle,
      content: content,
      timestamp: new Date().toISOString(),
      documents: selectedDocuments
    });
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${documentTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportToPDF = async () => {
    try {
      // Create a temporary div to render the content
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.width = '800px';
      tempDiv.style.padding = '40px';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      tempDiv.style.fontSize = '12px';
      tempDiv.style.lineHeight = '1.6';
      tempDiv.style.backgroundColor = 'white';
      
      tempDiv.innerHTML = `
        <h1 style="color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px; font-size: 24px;">
          ${documentTitle}
        </h1>
        <div style="white-space: pre-wrap; margin-bottom: 30px;">
          ${content.replace(/\n/g, '<br>')}
        </div>
        <div style="color: #666; font-size: 10px; border-top: 1px solid #ccc; padding-top: 20px;">
          Generated on: ${new Date().toLocaleString()}
        </div>
      `;
      
      document.body.appendChild(tempDiv);
      
      // Convert to canvas then to PDF
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      document.body.removeChild(tempDiv);
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth - 20; // 10mm margin on each side
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 10; // 10mm top margin
      
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= (pdfHeight - 20);
      
      // Add new pages if content is longer than one page
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 20);
      }
      
      pdf.save(`${documentTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const exportToWord = () => {
    // Convert to DOCX format (simplified - in production use a library like docx)
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <meta charset='utf-8'>
          <title>${documentTitle}</title>
        </head>
        <body>
          <h1>${documentTitle}</h1>
          <div>${content.replace(/\n/g, '<br>')}</div>
          <p><em>Generated on: ${new Date().toLocaleString()}</em></p>
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${documentTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateAISuggestions = async () => {
    if (!content.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Analyze this document and provide 3-5 specific suggestions for improvement. Focus on clarity, structure, and professional writing. Document: ${content.substring(0, 1000)}...`,
          documentIds: selectedDocuments
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const suggestions = data.response.split('\n').filter(line => line.trim().length > 0);
        setAiSuggestions(suggestions);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error generating suggestions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const applySuggestion = (suggestion) => {
    // Add the suggestion as a comment or integrate it into the content
    const newContent = content + `\n\n<!-- AI Suggestion: ${suggestion} -->\n`;
    setContent(newContent);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const resetContent = () => {
    if (window.confirm('Are you sure you want to reset the document? This cannot be undone.')) {
      setContent('');
      setDocumentTitle('Untitled Document');
      setAiSuggestions([]);
      setShowSuggestions(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <FileText className="h-8 w-8 text-primary-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Document Editor</h2>
            <p className="text-gray-600">AI-powered writing and editing assistant</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleEditing}
            className={`btn-secondary ${isEditing ? 'bg-primary-100 text-primary-700' : ''}`}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            {isEditing ? 'View Mode' : 'Edit Mode'}
          </button>
          
          <button
            onClick={saveDocument}
            className="btn-primary"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </button>
        </div>
      </div>

      {/* AI Assistance Panel */}
      <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-primary-900 flex items-center">
            <Bot className="h-5 w-5 mr-2" />
            AI Writing Assistant
          </h3>
          
          <button
            onClick={generateAISuggestions}
            disabled={isGenerating || !content.trim()}
            className="btn-primary text-sm disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RotateCcw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Get AI Suggestions
              </>
            )}
          </button>
        </div>

        {showSuggestions && aiSuggestions.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-primary-800">AI Suggestions:</h4>
            {aiSuggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-primary-200">
                <div className="flex-1">
                  <p className="text-sm text-gray-700">{suggestion}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => applySuggestion(suggestion)}
                    className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded hover:bg-primary-200"
                  >
                    Apply
                  </button>
                  <button
                    onClick={() => copyToClipboard(suggestion)}
                    className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
                  >
                    {copiedText === suggestion ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Document Editor */}
      <div className="card">
        <div className="mb-4">
          <input
            type="text"
            value={documentTitle}
            onChange={handleTitleChange}
            className="text-2xl font-bold text-gray-900 bg-transparent border-none outline-none w-full"
            placeholder="Document Title"
          />
        </div>

        <div className="border-t border-gray-200 pt-4">
          {isEditing ? (
            <textarea
              ref={editorRef}
              value={content}
              onChange={handleContentChange}
              className="w-full min-h-[500px] p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none font-mono text-sm"
              placeholder="Start writing your document here... Use markdown formatting for better structure."
            />
          ) : (
            <div className="min-h-[500px] p-4 bg-gray-50 rounded-lg">
              <div className="prose max-w-none">
                {content ? (
                  <div 
                    className="whitespace-pre-wrap text-gray-900"
                    dangerouslySetInnerHTML={{ 
                      __html: content
                        .replace(/\n/g, '<br>')
                        .replace(/# (.*)/g, '<h1 class="text-2xl font-bold text-gray-900 mb-4">$1</h1>')
                        .replace(/## (.*)/g, '<h2 class="text-xl font-semibold text-gray-800 mb-3">$1</h2>')
                        .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*)\*/g, '<em>$1</em>')
                    }}
                  />
                ) : (
                  <p className="text-gray-500 italic">No content to display. Switch to edit mode to start writing.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Export Options */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <button
              onClick={exportToPDF}
              className="btn-secondary"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Export as PDF
            </button>
            
            <button
              onClick={exportToWord}
              className="btn-secondary"
            >
              <Download className="h-4 w-4 mr-2" />
              Export as Word
            </button>
          </div>

          <button
            onClick={resetContent}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Reset Document
          </button>
        </div>
      </div>

      {/* Document Info */}
      {selectedDocuments.length > 0 && (
        <div className="card bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Source Documents</h3>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {documents.filter(doc => selectedDocuments.includes(doc.id)).map((doc) => (
              <div key={doc.id} className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                <span className="text-2xl">
                  {doc.filename.includes('.pdf') ? '📄' : 
                   doc.filename.includes('.doc') ? '📝' : 
                   doc.filename.includes('.txt') ? '📄' : '📁'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.filename}</p>
                  <p className="text-xs text-gray-500">{(doc.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentEditor; 