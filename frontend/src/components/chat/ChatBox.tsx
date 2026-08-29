import React, { useEffect, useState, useRef } from 'react';
import { chatService, ChatMessage } from '../../services/chatService';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ChatBoxProps {
  currentUserId: number;
  partnerId: number;
  donationId: number;
  onClose: () => void;
}

export const ChatBox: React.FC<ChatBoxProps> = ({ currentUserId, partnerId, donationId, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load history
    chatService.getChatHistory(donationId).then(setMessages).catch(console.error);

    // Connect to WebSocket
    chatService.connect(currentUserId, (newMessage) => {
      // Only add message if it belongs to this donation
      if (newMessage.donationId === donationId) {
        setMessages((prev) => {
          // Avoid duplicate messages if sender receives their own message back
          if (prev.find(m => m.id === newMessage.id)) return prev;
          return [...prev, newMessage];
        });
      }
    });

    return () => {
      chatService.disconnect();
    };
  }, [currentUserId, donationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const message: ChatMessage = {
      senderId: currentUserId,
      receiverId: partnerId,
      donationId,
      content: inputValue.trim(),
    };

    chatService.sendMessage(message);
    setInputValue('');
  };

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-white border border-gray-200 rounded-lg shadow-xl flex flex-col z-50 overflow-hidden">
      <div className="bg-forest text-white p-3 flex justify-between items-center">
        <h3 className="font-semibold">Chat</h3>
        <button onClick={onClose} className="text-white hover:text-gray-200">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="flex-1 p-3 overflow-y-auto h-64 bg-gray-50 flex flex-col space-y-2">
        {messages.map((msg, idx) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-2 rounded-lg text-sm ${isMe ? 'bg-forest text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                {msg.content}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-gray-200 bg-white flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-forest"
        />
        <Button type="submit" className="px-3 bg-forest hover:bg-forest-dark text-white rounded-md">Send</Button>
      </form>
    </div>
  );
};
