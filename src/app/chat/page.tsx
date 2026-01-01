'use client';

import { ChatInterface } from '@/components/chat/ChatInterface';

export default function ChatPage() {
  return (
    <div className="h-full">
      <div className="mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Financial Assistant</h1>
        <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">
          Ask questions about your spending, savings, and financial habits
        </p>
      </div>
      <ChatInterface />
    </div>
  );
}
