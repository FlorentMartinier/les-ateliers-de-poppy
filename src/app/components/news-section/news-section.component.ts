import { Component, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';

export interface NewsItem {
    title: string;
    date: string;
    image?: string;
    description: string;
    active?: boolean;
}

@Component({
    selector: 'app-news-section',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './news-section.component.html',
})
export class NewsSectionComponent implements OnInit {
    private http = inject(HttpClient);

    newsList = signal<NewsItem[]>([]);
    isLoading = signal<boolean>(true);
    selectedImage = signal<{ url: string; alt: string } | null>(null);

    ngOnInit(): void {
        const cacheBuster = `?t=${Date.now()}`;
        this.http.get<NewsItem[]>(`/assets/data/news.json${cacheBuster}`).subscribe({
            next: (data) => {
                this.newsList.set(data || []);
                this.isLoading.set(false);
            },
            error: () => {
                this.newsList.set([]);
                this.isLoading.set(false);
            },
        });
    }

    openImage(url: string, alt: string = ''): void {
        console.log('Opening image:', url, alt);
        this.selectedImage.set({ url, alt });
        // Empêche le scroll de la page derrière la modale
        document.body.style.overflow = 'hidden';
    }

    closeImage(): void {
        console.log('Closing image modal');
        this.selectedImage.set(null);
        document.body.style.overflow = '';
    }

    @HostListener('document:keydown.escape')
    onEscapeKey(): void {
        if (this.selectedImage()) {
            this.closeImage();
        }
    }
}