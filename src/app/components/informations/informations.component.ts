import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SiteConfig, SiteSection } from '../../models/site.models';
import { SiteService } from '../../services/site.service';
import { InformationComponent } from '../information/information.component';
import { filter } from 'rxjs';

@Component({
  selector: 'app-informations',
  imports: [CommonModule, InformationComponent, RouterModule],
  templateUrl: './informations.component.html'
})
export class InformationsComponent {
  config!: SiteConfig;
  activeSection!: SiteSection;
  isMenuOpen = false;
  isImageLoading = false;

  private platformId = inject(PLATFORM_ID);
  private translate = inject(TranslateService);

  constructor(
    private siteService: SiteService,
    private router: Router,
    private titleService: Title,
    private metaService: Meta
  ) { }

  ngOnInit() {
    //const browserLang = this.translate.getBrowserLang();
    //this.translate.use(browserLang && browserLang.match(/fr|en/) ? browserLang : 'fr');
    this.translate.use('fr');
    this.translate.setFallbackLang('fr');
    this.siteService.getSiteConfig().subscribe({
      next: (data) => {
        this.config = data;
        this.handleRouting();
        this.router.events.pipe(
          filter(event => event instanceof NavigationEnd)
        ).subscribe((event: NavigationEnd) => {
          this.handleRouting();
        });
      }
    });
  }

  handleRouting() {
    // Sécurité pour le build : si la config n'est pas chargée, on s'arrête
    if (!this.config || !this.config.sections) return;

    const rawPath = this.router.url.replace(/^\//, '').split('?')[0];
    const currentPath = decodeURIComponent(rawPath);

    // 1. On laisse le routeur Angular gérer les pages catégories dédiées
    const categoryPaths = ['les-ateliers-enfants-chez-vous', 'animations-adultes'];
    if (categoryPaths.includes(currentPath)) {
      return;
    }

    const matchedSection = this.config.sections.find(s => s.path === currentPath);

    if (matchedSection) {
      this.activeSection = matchedSection;
      const pageTitle = matchedSection.menu_title[matchedSection.menu_title.length - 1];

      const seoTitle = matchedSection.seoTitle
        || `${pageTitle} à domicile (Montpellier) | Ateliers de Poppy`;

      const seoDescription = matchedSection.seoDescription
        || `Découvrez ${pageTitle.toLowerCase()} à domicile à Montpellier et alentours avec Les ateliers de Poppy. Matériel fourni, animations pour enfants, adultes et événements.`;

      this.titleService.setTitle(seoTitle);
      this.metaService.updateTag({ name: 'description', content: seoDescription });
    } else if (this.config.sections.length > 0) {
      this.activeSection = this.config.sections[0];

      // CRUCIAL : On n'autorise la redirection QUE dans le vrai navigateur
      // Cela empêche le moteur de Prerender de casser son build à cause d'une redirection
      if (isPlatformBrowser(this.platformId)) {
        this.router.navigate([this.activeSection.path], { replaceUrl: true });
      }
    }
  }
}