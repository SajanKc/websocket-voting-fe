// src/app/photo-gallery/photo-gallery.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Photo } from '../../models/photo.model';
import { PhotoService } from '../../services/photo.service';
import { RealtimeService } from '../../services/realtime.service';
import { VoteUpdateMessage } from '../../models/vote-update-message.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-photo-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './photo-gallery.component.html',
  styleUrls: ['./photo-gallery.component.css'],
})
export class PhotoGalleryComponent implements OnInit, OnDestroy {
  photos: Photo[] = [];
  votedPhotos: Set<number> = new Set(); // Track which photos user has voted on
  private voteSubscription!: Subscription;

  constructor(
    private photoService: PhotoService,
    private realtimeService: RealtimeService
  ) {}

  ngOnInit(): void {
    this.loadPhotos();
    this.listenToVotes();
  }

  loadPhotos(): void {
    this.photoService.getAll().subscribe({
      next: (data) => {
        this.photos = data;
      },
      error: (err) => {
        console.error('Failed to load photos', err);
      },
    });
  }

  listenToVotes(): void {
    this.voteSubscription = this.realtimeService.voteUpdate$.subscribe(
      (update: VoteUpdateMessage | null) => {
        if (update) {
          this.updateVoteCount(update.submissionId, update.voteCount);
        }
      }
    );
  }

  updateVoteCount(submissionId: number, newCount: number): void {
    const photo = this.photos.find((p) => p.id === submissionId);
    if (photo) {
      photo.voteCount = newCount;
    }
  }

  vote(photoId: number): void {
    if (this.votedPhotos.has(photoId)) {
      alert('You already voted!');
      return;
    }

    this.votedPhotos.add(photoId);

    // ✅ Use HTTP POST (simple and reliable)
    this.photoService.vote(photoId).subscribe({
      next: (update) => {
        console.log('Voted successfully', update);
        // Real-time update will come via WebSocket
      },
      error: (err) => {
        console.error('Vote failed', err);
        this.votedPhotos.delete(photoId); // Allow retry
      },
    });
  }

  ngOnDestroy(): void {
    this.voteSubscription?.unsubscribe();
  }
}
