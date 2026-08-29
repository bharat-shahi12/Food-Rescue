import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../api/axios';

export interface ChatMessage {
  id?: number;
  senderId: number;
  receiverId: number;
  content: string;
  donationId: number;
  timestamp?: string;
}

class ChatService {
  private stompClient: Client | null = null;
  private currentSubscription: any = null;

  connect(userId: number, onMessageReceived: (msg: ChatMessage) => void) {
    const socket = new SockJS('http://localhost:8080/ws');
    
    this.stompClient = new Client({
      webSocketFactory: () => socket,
      debug: (str) => {
        // console.log(str);
      },
      onConnect: () => {
        if (this.currentSubscription) {
          this.currentSubscription.unsubscribe();
        }
        this.currentSubscription = this.stompClient?.subscribe(
          `/topic/messages/${userId}`,
          (message) => {
            if (message.body) {
              onMessageReceived(JSON.parse(message.body));
            }
          }
        );
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      },
    });

    this.stompClient.activate();
  }

  sendMessage(message: ChatMessage) {
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.publish({
        destination: '/app/chat',
        body: JSON.stringify(message),
      });
    } else {
      console.error('STOMP client is not connected!');
    }
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
    }
  }

  async getChatHistory(donationId: number): Promise<ChatMessage[]> {
    const response = await api.get(`/chat/history/${donationId}`);
    return response.data;
  }
}

export const chatService = new ChatService();
