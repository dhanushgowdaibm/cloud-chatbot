# Deployment Guide

This guide covers deploying the Cloud Chatbot application to various platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Vercel Deployment](#vercel-deployment)
4. [Azure App Service](#azure-app-service)
5. [Docker Deployment](#docker-deployment)
6. [Production Checklist](#production-checklist)

## Prerequisites

Before deploying, ensure you have:

- ✅ Azure Blob Storage account configured
- ✅ Azure OpenAI service with GPT-4 deployment
- ✅ All environment variables ready
- ✅ Application tested locally
- ✅ (Optional) Azure AD configured for authentication

## Environment Setup

### Required Environment Variables

```env
# Azure Blob Storage
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...
AZURE_STORAGE_CONTAINER_NAME=chatbot-documents

# Azure OpenAI
AZURE_OPENAI_API_KEY=your_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_API_VERSION=2024-02-15-preview

# Azure AD (Optional but recommended for production)
AZURE_AD_CLIENT_ID=your_client_id
AZURE_AD_CLIENT_SECRET=your_client_secret
AZURE_AD_TENANT_ID=your_tenant_id
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=generate_a_random_secret_key

# Application
NODE_ENV=production
```

### Generate Secrets

```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32
```

## Vercel Deployment

### Method 1: Vercel CLI

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
cd cloud-chatbot
vercel
```

4. **Add Environment Variables**
```bash
vercel env add AZURE_STORAGE_CONNECTION_STRING
vercel env add AZURE_OPENAI_API_KEY
# ... add all other variables
```

5. **Deploy to Production**
```bash
vercel --prod
```

### Method 2: GitHub Integration

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Add environment variables in project settings
6. Deploy

### Vercel Configuration

Create `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NODE_ENV": "production"
  }
}
```

## Azure App Service

### Using Azure CLI

1. **Install Azure CLI**
```bash
# Windows
winget install Microsoft.AzureCLI

# macOS
brew install azure-cli

# Linux
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
```

2. **Login to Azure**
```bash
az login
```

3. **Create Resource Group**
```bash
az group create --name cloud-chatbot-rg --location eastus
```

4. **Create App Service Plan**
```bash
az appservice plan create \
  --name cloud-chatbot-plan \
  --resource-group cloud-chatbot-rg \
  --sku B1 \
  --is-linux
```

5. **Create Web App**
```bash
az webapp create \
  --name cloud-chatbot-app \
  --resource-group cloud-chatbot-rg \
  --plan cloud-chatbot-plan \
  --runtime "NODE:18-lts"
```

6. **Configure Environment Variables**
```bash
az webapp config appsettings set \
  --name cloud-chatbot-app \
  --resource-group cloud-chatbot-rg \
  --settings \
    AZURE_STORAGE_CONNECTION_STRING="your_value" \
    AZURE_OPENAI_API_KEY="your_value" \
    AZURE_OPENAI_ENDPOINT="your_value" \
    AZURE_OPENAI_DEPLOYMENT_NAME="gpt-4" \
    NODE_ENV="production"
```

7. **Deploy Code**
```bash
# Using ZIP deployment
npm run build
zip -r deploy.zip .next node_modules package.json

az webapp deployment source config-zip \
  --name cloud-chatbot-app \
  --resource-group cloud-chatbot-rg \
  --src deploy.zip
```

### Using Azure Portal

1. Go to [Azure Portal](https://portal.azure.com)
2. Create new "Web App"
3. Configure:
   - Runtime: Node 18 LTS
   - Region: Choose closest to users
   - Plan: B1 or higher
4. Go to "Configuration" → "Application settings"
5. Add all environment variables
6. Deploy using:
   - GitHub Actions
   - Azure DevOps
   - FTP
   - Local Git

## Docker Deployment

### Create Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:18-alpine AS runner

WORKDIR /app

# Set to production
ENV NODE_ENV=production

# Copy necessary files from builder
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

### Create .dockerignore

```
node_modules
.next
.git
.env
.env.local
README.md
.vscode
```

### Build and Run

```bash
# Build image
docker build -t cloud-chatbot .

# Run container
docker run -p 3000:3000 \
  -e AZURE_STORAGE_CONNECTION_STRING="your_value" \
  -e AZURE_OPENAI_API_KEY="your_value" \
  -e AZURE_OPENAI_ENDPOINT="your_value" \
  -e AZURE_OPENAI_DEPLOYMENT_NAME="gpt-4" \
  cloud-chatbot
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - AZURE_STORAGE_CONNECTION_STRING=${AZURE_STORAGE_CONNECTION_STRING}
      - AZURE_OPENAI_API_KEY=${AZURE_OPENAI_API_KEY}
      - AZURE_OPENAI_ENDPOINT=${AZURE_OPENAI_ENDPOINT}
      - AZURE_OPENAI_DEPLOYMENT_NAME=${AZURE_OPENAI_DEPLOYMENT_NAME}
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

### Deploy to Azure Container Instances

```bash
# Create container registry
az acr create \
  --name cloudchatbotregistry \
  --resource-group cloud-chatbot-rg \
  --sku Basic

# Build and push image
az acr build \
  --registry cloudchatbotregistry \
  --image cloud-chatbot:latest .

# Deploy to ACI
az container create \
  --name cloud-chatbot \
  --resource-group cloud-chatbot-rg \
  --image cloudchatbotregistry.azurecr.io/cloud-chatbot:latest \
  --dns-name-label cloud-chatbot \
  --ports 3000 \
  --environment-variables \
    AZURE_STORAGE_CONNECTION_STRING="your_value" \
    AZURE_OPENAI_API_KEY="your_value"
```

## Production Checklist

### Security

- [ ] All environment variables are set securely
- [ ] HTTPS is enabled
- [ ] Azure AD authentication is configured
- [ ] CORS is properly configured
- [ ] Rate limiting is implemented
- [ ] Input validation is in place
- [ ] File upload size limits are set

### Performance

- [ ] Build is optimized (`npm run build`)
- [ ] Images are optimized
- [ ] Caching headers are set
- [ ] CDN is configured (if needed)
- [ ] Database connection pooling (if using DB)

### Monitoring

- [ ] Application Insights is configured
- [ ] Error tracking is set up
- [ ] Logging is configured
- [ ] Health check endpoint exists
- [ ] Alerts are configured

### Testing

- [ ] All features tested in production-like environment
- [ ] Load testing completed
- [ ] Security scanning done
- [ ] Accessibility testing done

### Documentation

- [ ] API documentation is up to date
- [ ] Deployment process is documented
- [ ] Environment variables are documented
- [ ] Troubleshooting guide is available

## Post-Deployment

### Verify Deployment

1. **Check Application**
```bash
curl https://your-domain.com
```

2. **Test File Upload**
- Upload a test document
- Verify it appears in Azure Blob Storage

3. **Test Chat**
- Send a test message
- Verify AI responds correctly

4. **Check Logs**
```bash
# Vercel
vercel logs

# Azure
az webapp log tail --name cloud-chatbot-app --resource-group cloud-chatbot-rg
```

### Monitor Performance

- Check response times
- Monitor error rates
- Track API usage
- Review costs

### Scaling

**Vercel**: Automatically scales

**Azure App Service**:
```bash
az appservice plan update \
  --name cloud-chatbot-plan \
  --resource-group cloud-chatbot-rg \
  --sku P1V2
```

**Docker**: Use Kubernetes or Docker Swarm for orchestration

## Troubleshooting

### Common Issues

1. **Build Fails**
   - Check Node.js version
   - Verify all dependencies are installed
   - Check for TypeScript errors

2. **Environment Variables Not Working**
   - Verify variables are set in deployment platform
   - Check variable names match exactly
   - Restart application after setting variables

3. **Azure Connection Issues**
   - Verify connection strings
   - Check firewall rules
   - Ensure service is running

4. **Performance Issues**
   - Enable caching
   - Optimize database queries
   - Use CDN for static assets
   - Scale up resources

## Support

For deployment issues:
- Check platform-specific documentation
- Review application logs
- Contact platform support
- Open GitHub issue

---

**Happy Deploying! 🚀**