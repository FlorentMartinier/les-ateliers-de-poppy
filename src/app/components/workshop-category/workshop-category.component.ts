import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { SiteService } from '../../services/site.service'; // <-- Adapte le chemin si besoin
import { TranslateService } from '@ngx-translate/core';

export interface WorkshopItem {
    menu_title: string[];
    path: string;
    banner_image?: string;
    seoDescription?: string;
}

@Component({
    selector: 'app-workshop-category',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './workshop-category.component.html',
})
export class WorkshopCategoryComponent implements OnInit {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private siteService = inject(SiteService);
    private translate = inject(TranslateService);

    titleKey = signal<string>('WORKSHOP_CATEGORY.DEFAULT_TITLE');
    subtitleKey = signal<string>('');
    workshops = signal<WorkshopItem[]>([]);

    ngOnInit(): void {
        // 1. Récupère le titre/sous-titre définis dans app.routes.ts
        const routeData = this.route.snapshot.data;
        if (routeData['titleKey']) this.titleKey.set(routeData['titleKey']);
        if (routeData['subtitleKey']) this.subtitleKey.set(routeData['subtitleKey']);

        // 2. Récupère l'URL courante sans le slash de début (ex: "les-ateliers-enfants-chez-vous")
        const currentPath = this.router.url.split('?')[0].replace(/^\//, '');

        // 3. Charge le JSON global via ton service existant et filtre les ateliers
        this.siteService.getSiteConfig().subscribe({
            next: (data) => {
                const allSections: WorkshopItem[] = data?.sections || [];
                const filtered = allSections.filter(
                    (section) =>
                        section.path &&
                        section.path.includes(currentPath) &&
                        section.path !== currentPath
                );
                this.workshops.set(filtered);
            },
            error: (err) => {
                console.error('Erreur lors du chargement des ateliers :', err);
            },
        });
    }

    t(key: string, params?: Record<string, any>): string {
        return this.translate.instant(key, params);
    }
}