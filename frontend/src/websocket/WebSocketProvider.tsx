import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (topic: string, callback: (message: any) => void) => StompSubscription | null;
  client: Client | null;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    // Only connect if the user is authenticated (token exists)
    const token = localStorage.getItem('token');
    
    // We get the VITE_API_URL and strip the /api off the end, and attach /ws
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
    const wsUrl = `${baseUrl}/ws`;

    const client = new Client({
      // We use webSocketFactory because SockJS is required
      webSocketFactory: () => new SockJS(wsUrl),
      // SockJS headers can't be easily modified in the browser API, 
      // so STOMP connectHeaders are used if Spring Security is configured to read STOMP headers
      connectHeaders: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      debug: (str) => {
        // console.log('STOMP: ', str); // Uncomment for debugging
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      setIsConnected(true);
      console.log('Connected to WebSocket Engine 🚀');
    };

    client.onDisconnect = () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket');
    };

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
      }
    };
  }, []);

  const subscribe = (topic: string, callback: (message: any) => void): StompSubscription | null => {
    if (!clientRef.current || !clientRef.current.connected) {
      console.warn(`Cannot subscribe to ${topic} because STOMP client is not connected.`);
      return null;
    }

    return clientRef.current.subscribe(topic, (message: IMessage) => {
      if (message.body) {
        try {
          const parsed = JSON.parse(message.body);
          callback(parsed);
        } catch (e) {
          console.error("Failed to parse websocket message", e);
        }
      }
    });
  };

  return (
    <WebSocketContext.Provider value={{ isConnected, subscribe, client: clientRef.current }}>
      {children}
    </WebSocketContext.Provider>
  );
};
