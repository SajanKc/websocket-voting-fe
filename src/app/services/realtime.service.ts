// realtime.service.ts

import { Injectable } from '@angular/core';
import SockJS from 'sockjs-client';
import { Client, Message, StompSubscription } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import { VoteUpdateMessage } from '../models/vote-update-message.model';

@Injectable({
  providedIn: 'root',
})
export class RealtimeService {
  private client: Client;
  private subscription: StompSubscription | null = null;
  private voteSubject = new BehaviorSubject<VoteUpdateMessage | null>(null);

  public voteUpdate$ = this.voteSubject.asObservable();

  constructor() {
    this.client = new Client();

    // ✅ Use SockJS directly via Stomp.over()
    this.client.webSocketFactory = () => {
      return new SockJS('http://localhost:8080/ws') as any;
    };

    this.client.onConnect = (frame) => {
      console.log('✅ Connected to STOMP', frame);

      // Subscribe to real-time votes
      this.subscription = this.client.subscribe(
        '/topic/votes',
        (message: Message) => {
          const body: VoteUpdateMessage = JSON.parse(message.body);
          this.voteSubject.next(body);
        }
      );
    };

    this.client.onStompError = (error) => {
      console.error('STOMP Error', error);
    };

    this.client.activate(); // Start connection
  }

  /**
   * Send a vote to the server
   */
  sendVote(submissionId: number): void {
    if (this.client.connected) {
      this.client.publish({
        destination: '/app/vote',
        body: JSON.stringify({ submissionId }),
      });
      console.log('📤 Vote sent:', submissionId);
    } else {
      console.warn('⚠️ STOMP not connected. Cannot send vote.');
    }
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.client.deactivate();
  }
}
