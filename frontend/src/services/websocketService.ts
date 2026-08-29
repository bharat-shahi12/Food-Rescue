import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  private client: Client | null = null;
  private connected = false;

  connect(onConnect?: () => void) {
    if (this.connected) return;

    // Use absolute URL since we are running frontend on a different port
    const socketUrl = 'http://localhost:8080/ws';
    
    this.client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      debug: function (str) {
        console.log('STOMP: ' + str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.client.onConnect = () => {
      this.connected = true;
      if (onConnect) onConnect();
    };

    this.client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    this.client.activate();
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.connected = false;
    }
  }

  subscribe(topic: string, callback: (message: any) => void) {
    if (!this.client || !this.connected) {
      console.warn("WebSocket is not connected. Cannot subscribe to " + topic);
      return null;
    }
    
    return this.client.subscribe(topic, (message) => {
      if (message.body) {
        callback(JSON.parse(message.body));
      }
    });
  }

  publish(destination: string, body: any) {
    if (!this.client || !this.connected) {
      console.error("WebSocket is not connected. Cannot publish.");
      return;
    }

    this.client.publish({
      destination: destination,
      body: JSON.stringify(body),
    });
  }
}

export const wsService = new WebSocketService();
