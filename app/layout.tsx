import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Cloud Chatbot - AI Assistant with Document Context',
  description: 'Intelligent chatbot that understands your documents stored in Azure Blob Storage',
  keywords: ['chatbot', 'AI', 'Azure', 'document search', 'OpenAI'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}

// Made with Bob
