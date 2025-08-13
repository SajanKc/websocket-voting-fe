import { Component } from '@angular/core';
import { PhotoGalleryComponent } from './components/photo-gallery/photo-gallery.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PhotoGalleryComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'websocketdemo-ui';
}
