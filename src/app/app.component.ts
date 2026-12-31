import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from "./components/header/header.component";
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { MenuItem, PromoConfig, SiteConfig, SiteSection } from './models/site.models';
import { SiteService } from './services/site.service';
declare var goatcounter: any; // Permet à TypeScript de reconnaître l'objet global GoatCounter

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SidebarComponent, FooterComponent, RouterModule, HeaderComponent],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  config!: SiteConfig;
  menuTree: MenuItem[] = [];
  activeSection!: SiteSection;
  isMenuOpen = false;
  isImageLoading = false;
  isPromoActive = false;

  private platformId = inject(PLATFORM_ID);
  private translate = inject(TranslateService);

  constructor(
    private siteService: SiteService,
    private router: Router,
  ) { }

  ngOnInit() {
    // const browserLang = this.translate.getBrowserLang();
    // this.translate.use(browserLang && browserLang.match(/fr|en/) ? browserLang : 'fr');
    this.translate.use('fr');
    this.translate.setFallbackLang('fr');
    this.siteService.getSiteConfig().subscribe({
      next: (data) => {
        this.config = data;
        this.buildMenuTree();

        this.router.events.pipe(
          filter(event => event instanceof NavigationEnd)
        ).subscribe((event: NavigationEnd) => {
          this.isImageLoading = true;
          if (this.activeSection) {
            this.isPromoActive = this.checkIfPromoActive(this.activeSection.promo);
          }
          if (typeof goatcounter !== 'undefined' && goatcounter.count) {
            goatcounter.count({
              path: event.urlAfterRedirects,
            });
          }
        });
      }
    });
  }



  onImageLoad() {
    this.isImageLoading = false;
  }

  buildMenuTree() {
    const tree: MenuItem[] = [];
    this.config.sections.forEach((section, index) => {
      const titles = section.menu_title;
      const sectionPromoActive = this.checkIfPromoActive(section.promo);
      if (titles.length === 1) {
        tree.push({ title: titles[0], sectionIndex: index, isPromo: sectionPromoActive });
      } else if (titles.length === 2) {
        const parentTitle = titles[0];
        const subTitle = titles[1];

        let parent = tree.find(item => item.title === parentTitle);
        if (!parent) {
          parent = { title: parentTitle, subItems: [], isPromo: sectionPromoActive };
          tree.push(parent);
        }
        parent.subItems?.push({ title: subTitle, sectionIndex: index, isPromo: sectionPromoActive });
      }
    });
    this.menuTree = tree;
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  selectSection(index: number) {
    const targetSection = this.config.sections[index];
    this.isMenuOpen = false;
    this.router.navigate([targetSection.path]);

    // 💡 Sécurité : On protège le scrollTo pour le serveur Node.js
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private checkIfPromoActive(promo: PromoConfig | undefined): boolean {
    if (!promo) return false;

    // On récupère la date du jour (sans l'heure pour une comparaison propre)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // On transforme les chaînes du JSON en vrais objets Date
    const start = new Date(promo.startDate);
    const end = new Date(promo.endDate);

    // On s'assure que les heures soient à zéro pour la comparaison
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    // La promo est active si aujourd'hui est entre le début et la fin (inclus)
    return today >= start && today <= end;
  }
}