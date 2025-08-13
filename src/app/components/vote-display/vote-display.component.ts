import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { VoteUpdateMessage } from '../../models/vote-update-message.model';
import { RealtimeService } from '../../services/realtime.service';

@Component({
  selector: 'app-vote-display',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vote-display.component.html',
  styleUrls: ['./vote-display.component.css'],
})
export class VoteDisplayComponent implements OnInit, OnDestroy {
  latestUpdate: VoteUpdateMessage | null = null;
  private subscription!: Subscription;

  constructor(private realtimeService: RealtimeService) {}

  ngOnInit(): void {
    this.subscription = this.realtimeService.voteUpdate$.subscribe(
      (update: VoteUpdateMessage | null) => {
        if (update) {
          console.log('Live vote update received:', update);
          this.latestUpdate = update;
        }
      }
    );
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
