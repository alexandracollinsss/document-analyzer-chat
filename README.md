# Document Analyzer with ChatGPT Integration

A modern web application that allows users to upload documents, save them, and interact with a ChatGPT wrapper to generate AI-powered reports based on document context.

## Features

- **Document Upload & Storage**: Support for PDF, DOC, DOCX, TXT, and CSV files
- **Drag & Drop Interface**: Modern, intuitive file upload experience
- **Document Management**: View, select, and delete uploaded documents
- **AI Chat Interface**: ChatGPT-powered conversation with document context
- **Report Generation**: AI assistance for creating reports based on document content
- **Responsive Design**: Modern UI built with React and Tailwind CSS
- **Real-time Chat**: Interactive chat interface with message history
- **Export Functionality**: Download chat transcripts and generated content

## Tech Stack

### Backend
- **Node.js** with Express.js
- **Multer** for file uploads
- **OpenAI API** for ChatGPT integration
- **File system storage** (configurable for production)

### Frontend
- **React 18** with functional components and hooks
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Responsive design** for all devices

## Prerequisites

- Node.js 16+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd document-analyzer-chat
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your OpenAI API key:
   ```env
   OPENAI_API_KEY=your_actual_api_key_here
   PORT=3001
   ```

4. **Build the client**
   ```bash
   npm run build:client
   ```

## Usage

### Development Mode

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **In a separate terminal, start the React client**
   ```bash
   cd client
   npm start
   ```

3. **Open your browser**
   - Backend: http://localhost:3001
   - Frontend: http://localhost:3000

### Production Mode

1. **Build the client**
   ```bash
   npm run build:client
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

3. **Open your browser**
   - Application: http://localhost:3001

## How to Use

### 1. Upload Documents
- Navigate to the "Upload Documents" tab
- Drag and drop files or click to browse
- Supported formats: PDF, DOC, DOCX, TXT, CSV
- Maximum file size: 10MB

### 2. Manage Documents
- View all uploaded documents in the "Document Library" tab
- Select documents to use as context for AI chat
- Delete documents you no longer need

### 3. AI Chat & Report Generation
- Go to the "AI Chat & Reports" tab
- Select documents to provide context
- Ask questions or request report generation
- Use suggested prompts for common tasks
- Copy AI responses or download chat transcripts

### 4. Suggested Prompts
- "Summarize the key points from the uploaded documents"
- "Create an executive summary based on the document content"
- "Identify the main themes and trends in the documents"
- "Generate a structured report outline"
- "What are the key findings and recommendations?"
- "Analyze the data and provide insights"
- "Create a professional summary for stakeholders"

## API Endpoints

- `POST /api/upload` - Upload a document
- `GET /api/documents` - Get all documents
- `DELETE /api/documents/:id` - Delete a document
- `POST /api/chat` - Send a message to ChatGPT

## File Structure

```
├── server.js                 # Main Express server
├── package.json             # Backend dependencies
├── env.example              # Environment variables template
├── uploads/                 # Document storage directory
├── client/                  # React frontend
│   ├── public/             # Static files
│   ├── src/                # React source code
│   │   ├── components/     # React components
│   │   ├── App.js          # Main app component
│   │   └── index.js        # React entry point
│   ├── package.json        # Frontend dependencies
│   └── tailwind.config.js  # Tailwind CSS configuration
└── README.md               # This file
```

## Configuration

### OpenAI API
- Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
- Add it to your `.env` file
- The app uses GPT-3.5 Turbo by default

### File Storage
- Currently uses local file system storage
- For production, consider using cloud storage (AWS S3, Google Cloud Storage)
- Configure in `server.js` and environment variables

### Port Configuration
- Default backend port: 3001
- Default frontend port: 3000 (development)
- Change in `.env` file or environment variables

## Production Considerations

### Security
- Implement user authentication and authorization
- Add rate limiting for API endpoints
- Validate file types and sizes server-side
- Use HTTPS in production

### Performance
- Implement database storage instead of in-memory
- Add file compression and optimization
- Use CDN for static assets
- Implement caching strategies

### Scalability
- Use cloud storage for documents
- Implement queue system for large file processing
- Add load balancing for multiple instances
- Consider microservices architecture

## Troubleshooting

### Common Issues

1. **OpenAI API Error**
   - Check your API key in `.env`
   - Verify API key has sufficient credits
   - Check API rate limits

2. **File Upload Issues**
   - Ensure file size is under 10MB
   - Check file format is supported
   - Verify uploads directory has write permissions

3. **Build Errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check Node.js version compatibility
   - Verify all dependencies are installed

### Debug Mode
- Check server console for backend errors
- Use browser developer tools for frontend issues
- Verify API endpoints are accessible

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Check the troubleshooting section
- Review the code comments
- Open an issue on GitHub

## Roadmap

- [ ] User authentication and accounts
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Cloud storage integration
- [ ] Advanced document parsing (better PDF/DOC support)
- [ ] Document versioning
- [ ] Collaborative features
- [ ] Advanced AI models support
- [ ] Mobile app
- [ ] API rate limiting and usage tracking
- [ ] Export to multiple formats (PDF, DOCX, etc.) 