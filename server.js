const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdfParse = require('pdf-parse');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Initialize Google Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Allow common document formats
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, and CSV files are allowed.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Store documents in memory (in production, use a database)
let documents = [];

// Routes
app.post('/api/upload', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const document = {
      id: uuidv4(),
      filename: req.file.originalname,
      storedName: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype,
      uploadDate: new Date().toISOString(),
      content: await extractTextFromFile(req.file.path, req.file.mimetype)
    };

    documents.push(document);

    res.json({
      success: true,
      document: {
        id: document.id,
        filename: document.filename,
        size: document.size,
        uploadDate: document.uploadDate
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload document' });
  }
});

app.get('/api/documents', (req, res) => {
  const documentList = documents.map(doc => ({
    id: doc.id,
    filename: doc.filename,
    size: doc.size,
    uploadDate: doc.uploadDate
  }));
  res.json(documentList);
});

app.delete('/api/documents/:id', (req, res) => {
  try {
    const documentId = req.params.id;
    const documentIndex = documents.findIndex(doc => doc.id === documentId);
    
    if (documentIndex === -1) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const document = documents[documentIndex];
    
    // Remove file from filesystem
    fs.removeSync(document.path);
    
    // Remove from documents array
    documents.splice(documentIndex, 1);
    
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, documentIds } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get context from selected documents
    let context = '';
    if (documentIds && documentIds.length > 0) {
      const selectedDocs = documents.filter(doc => documentIds.includes(doc.id));
      context = selectedDocs.map(doc => `Document: ${doc.filename}\nContent: ${doc.content}`).join('\n\n');
    }

    // Prepare the prompt for Gemini
    const prompt = `You are a helpful assistant that analyzes documents and helps users write reports. 
    ${context ? 'Use the following document context to answer the user\'s question:\n\n' + context : ''}
    
    Provide clear, concise, and helpful responses. If the user is asking for help with report writing, 
    structure your response in a way that would be helpful for report creation.
    
    User question: ${message}`;

    // Get Gemini model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    res.json({
      success: true,
      response: response,
      usage: { total_tokens: response.length } // Gemini doesn't provide detailed usage like OpenAI
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

app.post('/api/edit', async (req, res) => {
  try {
    const { instruction, content, documentIds } = req.body;

    if (!instruction || !content) {
      return res.status(400).json({ error: 'instruction and content are required' });
    }

    let context = '';
    if (documentIds && documentIds.length > 0) {
      const selectedDocs = documents.filter(doc => documentIds.includes(doc.id));
      context = selectedDocs.map(doc => `Document: ${doc.filename}\nContent: ${doc.content}`).join('\n\n');
    }

    const prompt = `You are a professional writing assistant. You will receive an existing document and an editing instruction. \n\n` +
      `${context ? 'Use the following document context when helpful (do not duplicate it):\n\n' + context + '\n\n' : ''}` +
      `Edit the document to fulfill the instruction. Maintain original meaning, improve clarity and structure, and keep formatting sensible. \n` +
      `Return ONLY the full revised document as plain text. Do not include any commentary.\n\n` +
      `Instruction: ${instruction}\n\n` +
      `Original Document:\n${content}`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const revisedText = result.response.text();

    return res.json({ success: true, revisedContent: revisedText });
  } catch (error) {
    console.error('Edit error:', error);
    return res.status(500).json({ error: 'Failed to process edit request' });
  }
});

// Helper function to extract text from different file types
async function extractTextFromFile(filePath, mimetype) {
  try {
    if (mimetype === 'text/plain' || mimetype === 'text/csv') {
      return await fs.readFile(filePath, 'utf-8');
    } else if (mimetype === 'application/pdf') {
      // Parse PDF content using pdf-parse
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } else {
      // For DOC/DOCX, we'll return a placeholder since parsing requires additional libraries
      // In production, you'd want to use a library like mammoth
      return '[Document content - text extraction not implemented in this demo]';
    }
  } catch (error) {
    console.error('Text extraction error:', error);
    return '[Error extracting text from document]';
  }
}

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
}); 