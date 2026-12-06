import { Component, OnInit, inject, signal } from '@angular/core';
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
}