import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, FileText, Download, Copy, Check } from 'lucide-react';

const ChatInterface = ({ selectedDocuments, documents, workingContent, onApplyEdit }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedPrompts] = useState([
    "Summarize the key points from the uploaded documents",
    "Create an executive summary based on the document content",
    "Identify the main themes and trends in the documents",
    "Generate a structured report outline",
    "What are the key findings and recommendations?",
    "Analyze the data and provide insights",
    "Create a professional summary for stakeholders"
  ]);
  const messagesEndRef = useRef(null);
  const [copiedMessage, setCopiedMessage] = useState(null);
  const [editInstruction, setEditInstruction] = useState('');
  const [isEditingDoc, setIsEditingDoc] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          documentIds: selectedDocuments
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: data.response,
          timestamp: new Date().toISOString(),
          usage: data.usage
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const error = await response.json();
        const errorMessage = {
          id: Date.now() + 1,
          type: 'error',
          content: `Error: ${error.error}`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: 'Failed to send message. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendEditInstruction = async () => {
    if (!editInstruction.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: editInstruction,
          content: workingContent || '',
          documentIds: selectedDocuments,
        })
      });
      if (!response.ok) throw new Error('Edit request failed');
      const data = await response.json();
      onApplyEdit?.(data.revisedContent);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: 'Applied your edit to the document.',
        timestamp: new Date().toISOString()
      }]);
      setEditInstruction('');
      setIsEditingDoc(false);
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now(), type: 'error', content: 'Failed to apply edit', timestamp: new Date().toISOString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(text);
      setTimeout(() => setCopiedMessage(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const downloadChat = () => {
    const chatContent = messages.map(msg => {
      const timestamp = new Date(msg.timestamp).toLocaleString();
      const sender = msg.type === 'user' ? 'You' : 'AI Assistant';
      return `[${timestamp}] ${sender}: ${msg.content}`;
    }).join('\n\n');

    const blob = new Blob([chatContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-transcript-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getSelectedDocumentsInfo = () => {
    return documents.filter(doc => selectedDocuments.includes(doc.id));
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Sidebar - Document Context */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Document Context
            </h3>
            
            {selectedDocuments.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">
                  No documents selected for chat context
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  Select documents from the Document Library to provide context for the AI
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {getSelectedDocumentsInfo().map((doc) => (
                  <div key={doc.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <span className="text-2xl">
                      {doc.filename.includes('.pdf') ? '📄' : 
                       doc.filename.includes('.doc') ? '📝' : 
                       doc.filename.includes('.txt') ? '📄' : '📁'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.filename}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(doc.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Suggested Prompts
              </h4>
              <div className="space-y-2">
                {suggestedPrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => setInputMessage(prompt)}
                    className="text-left text-sm text-gray-600 hover:text-primary-600 transition-colors duration-200 p-2 rounded hover:bg-gray-50 w-full"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="lg:col-span-2">
          <div className="card h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  AI Chat & Report Generation
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedDocuments.length > 0 
                    ? `Using ${selectedDocuments.length} document${selectedDocuments.length !== 1 ? 's' : ''} as context`
                    : 'No document context selected'
                  }
                </p>
              </div>
              
              {messages.length > 0 && (
                <button
                  onClick={downloadChat}
                  className="btn-secondary text-sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Chat
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <Bot className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Start a conversation
                  </h3>
                  <p className="text-gray-500">
                    Ask questions about your documents or request help with report generation.
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.type === 'user'
                          ? 'bg-primary-600 text-white'
                          : message.type === 'error'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="flex items-start space-x-2">
                        {message.type === 'user' ? (
                          <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        ) : message.type === 'error' ? (
                          <span className="text-red-600">⚠️</span>
                        ) : (
                          <Bot className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        )}
                        
                        <div className="flex-1">
                          <div className="whitespace-pre-wrap">{message.content}</div>
                          
                          {message.usage && (
                            <div className="text-xs opacity-75 mt-2 pt-2 border-t border-current border-opacity-20">
                              Tokens used: {message.usage.total_tokens}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-current border-opacity-20">
                        <span className="text-xs opacity-75">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                        
                        {message.type === 'ai' && (
                          <button
                            onClick={() => copyToClipboard(message.content)}
                            className="text-xs opacity-75 hover:opacity-100 transition-opacity duration-200"
                          >
                            {copiedMessage === message.content ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <Bot className="h-4 w-4 text-gray-600" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Chat or switch to Edit to modify the working document</span>
                <button
                  onClick={() => setIsEditingDoc(v => !v)}
                  className={`text-xs px-2 py-1 rounded ${isEditingDoc ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'}`}
                >{isEditingDoc ? 'Editing Mode' : 'Chat Mode'}</button>
              </div>

              {isEditingDoc ? (
                <div className="space-y-2">
                  <textarea
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    placeholder="Describe how to improve or edit the document (e.g., ‘Make the summary more compelling and concise’)..."
                    className="flex-1 input-field resize-none"
                    rows="3"
                    disabled={isLoading}
                  />
                  <div className="flex justify-end">
                    <button onClick={sendEditInstruction} disabled={!editInstruction.trim() || isLoading} className="btn-primary disabled:opacity-50">Apply Edit</button>
                  </div>
                </div>
              ) : (
                <div className="flex space-x-3">
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask about your documents or request help with report generation..."
                    className="flex-1 input-field resize-none"
                    rows="3"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="btn-primary self-end disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                <span>{isEditingDoc ? 'Provide an edit instruction' : 'Press Enter to send, Shift+Enter for new line'}</span>
                <span>{(isEditingDoc ? editInstruction.length : inputMessage.length)} characters</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface; 