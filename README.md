# Cloud Chatbot - AI-Powered Document Assistant

A modern, full-stack chatbot application that integrates with Azure Blob Storage and Azure OpenAI to provide intelligent document-based conversations. Built with Next.js 14, TypeScript, and Tailwind CSS.

## 🌟 Features

- **Azure Integration**: Secure document storage with Azure Blob Storage
- **AI-Powered Chat**: Powered by Azure OpenAI GPT-4 for intelligent responses
- **Semantic Search**: Vector-based search across your documents for contextual answers
- **Multi-Format Support**: Upload PDF, DOC, DOCX, TXT, and JSON files
- **Real-time Processing**: Instant document indexing and chat responses
- **Beautiful UI**: Modern, responsive design with dark mode support
- **Multi-Tenant**: Support for multiple users with isolated data
- **Type-Safe**: Built with TypeScript for reliability

## 🏗️ Architecture

```
┌─────────────────┐
│   Next.js App   │
│   (Frontend)    │
└────────┬────────┘
         │
         ├─────────────────────────────────┐
         │                                 │
┌────────▼────────┐              ┌────────▼────────┐
│   API Routes    │              │   Components    │
│  - /api/chat    │              │  - ChatInterface│
│  - /api/upload  │              │  - FileUpload   │
└────────┬────────┘              └─────────────────┘
         │
         ├──────────────┬──────────────┐
         │              │              │
┌────────▼────────┐ ┌──▼──────────┐ ┌─▼─────────────┐
│ Azure Blob      │ │ Azure       │ │ Vector Store  │
│ Storage         │ │ OpenAI      │ │ (In-Memory)   │
└─────────────────┘ └─────────────┘ └───────────────┘
```

## 📋 Prerequisites

- Node.js 18+ installed
- Azure account with:
  - Azure Blob Storage account
  - Azure OpenAI service with GPT-4 deployment
  - (Optional) Azure AD for authentication

## 🚀 Getting Started

### 1. Clone and Install

```bash
cd cloud-chatbot
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Azure credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Azure credentials:

```env
# Azure Blob Storage
AZURE_STORAGE_CONNECTION_STRING=your_connection_string
AZURE_STORAGE_CONTAINER_NAME=chatbot-documents

# Azure OpenAI
AZURE_OPENAI_API_KEY=your_api_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_API_VERSION=2024-02-15-preview

# Azure AD (Optional)
AZURE_AD_CLIENT_ID=your_client_id
AZURE_AD_CLIENT_SECRET=your_client_secret
AZURE_AD_TENANT_ID=your_tenant_id
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
cloud-chatbot/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # Chat API endpoint
│   │   └── upload/
│   │       └── route.ts          # File upload API endpoint
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/
│   ├── ChatInterface.tsx         # Chat UI component
│   └── FileUpload.tsx            # File upload component
├── lib/
│   ├── azure-storage.ts          # Azure Blob Storage service
│   ├── azure-openai.ts           # Azure OpenAI service
│   ├── document-processor.ts     # Document text extraction
│   └── vector-store.ts           # Vector database for semantic search
├── .env.example                  # Environment variables template
├── next.config.js                # Next.js configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies
```

## 🔧 Configuration

### Azure Blob Storage Setup

1. Create a Storage Account in Azure Portal
2. Create a container named `chatbot-documents` (or your preferred name)
3. Get the connection string from "Access keys" section
4. Add to `.env` file

### Azure OpenAI Setup

1. Create an Azure OpenAI resource
2. Deploy a GPT-4 model
3. Get the API key and endpoint
4. Add to `.env` file

### Azure AD Setup (Optional)

1. Register an application in Azure AD
2. Configure redirect URIs
3. Create a client secret
4. Add credentials to `.env` file

## 🎨 Customization

### Styling

The application uses Tailwind CSS. Customize colors in `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      },
    },
  },
}
```

### AI Behavior

Modify the system prompt in `lib/azure-openai.ts`:

```typescript
const systemMessage = context
  ? `Your custom system prompt with context...`
  : 'Your custom default prompt...';
```

## 📊 Features in Detail

### Document Processing

- **Supported Formats**: PDF, DOC, DOCX, TXT, JSON
- **Text Extraction**: Automatic text extraction from documents
- **Chunking**: Smart text chunking for better context retrieval
- **Metadata**: Stores file metadata for tracking

### Semantic Search

- **Vector Embeddings**: Uses Azure OpenAI embeddings
- **Cosine Similarity**: Finds most relevant document chunks
- **Context Injection**: Automatically adds relevant context to chat

### Chat Interface

- **Real-time Responses**: Instant AI responses
- **Message History**: Maintains conversation context
- **Markdown Support**: Rich text formatting in responses
- **Responsive Design**: Works on mobile and desktop

## 🔒 Security Considerations

- Store sensitive credentials in environment variables
- Use Azure AD for production authentication
- Implement rate limiting for API endpoints
- Validate file uploads (size, type)
- Sanitize user inputs
- Use HTTPS in production

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel dashboard.

### Azure App Service

```bash
az webapp up --name your-app-name --resource-group your-rg
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance Optimization

- **Vector Store**: Consider using Azure Cognitive Search for production
- **Caching**: Implement Redis for chat history
- **CDN**: Use Azure CDN for static assets
- **Database**: Add PostgreSQL for persistent storage

## 🐛 Troubleshooting

### Common Issues

1. **TypeScript Errors**: Run `npm install` to ensure all dependencies are installed
2. **Azure Connection**: Verify credentials in `.env` file
3. **File Upload Fails**: Check Azure Blob Storage permissions
4. **Chat Not Working**: Verify Azure OpenAI deployment name

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Azure OpenAI](https://azure.microsoft.com/en-us/products/ai-services/openai-service)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Lucide](https://lucide.dev/)

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review Azure OpenAI documentation

---

**Built with ❤️ for intelligent document conversations**