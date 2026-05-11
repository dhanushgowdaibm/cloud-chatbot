'use client';

import { useState } from 'react';
import ChatInterface from '@/components/ChatInterface';
import FileUpload from '@/components/FileUpload';
import { MessageSquare, Upload as UploadIcon, Menu, X } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'chat' | 'upload'>('chat');
  const [userId] = useState('demo-user-' + Math.random().toString(36).substr(2, 9));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">Cloud Chatbot</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">AI-Powered Document Assistant</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'chat'
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Chat
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'upload'
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <UploadIcon className="w-4 h-4 inline mr-2" />
                Upload
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2 animate-slide-up">
              <button
                onClick={() => {
                  setActiveTab('chat');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'chat'
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <MessageSquare className="w-5 h-5" />
                Chat
              </button>
              <button
                onClick={() => {
                  setActiveTab('upload');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'upload'
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <UploadIcon className="w-5 h-5" />
                Upload Documents
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Area */}
          <div className="lg:col-span-2">
            {activeTab === 'chat' ? (
              <div className="h-[calc(100vh-12rem)] animate-fade-in">
                <ChatInterface userId={userId} />
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6">
                  <h2 className="text-2xl font-bold mb-4 gradient-text">
                    Upload Your Documents
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Upload documents to enable the AI assistant to answer questions based on your content.
                  </p>
                  <FileUpload
                    userId={userId}
                    onUploadComplete={() => {
                      // Optionally switch to chat after upload
                      setTimeout(() => setActiveTab('chat'), 1000);
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 sticky top-24">
              <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
                Features
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">Azure Integration</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Secure storage with Azure Blob Storage
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">AI-Powered</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Powered by Azure OpenAI GPT-4
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">Smart Search</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Semantic search across your documents
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">Multi-Format</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Supports PDF, DOC, DOCX, TXT, JSON
                    </p>
                  </div>
                </li>
              </ul>

              <div className="mt-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                <p className="text-sm text-primary-900 dark:text-primary-100">
                  <strong>Your User ID:</strong>
                  <br />
                  <code className="text-xs bg-white dark:bg-gray-800 px-2 py-1 rounded mt-1 inline-block">
                    {userId}
                  </code>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Made with Bob
