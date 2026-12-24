import { Routes } from '@angular/router';
import { InformationsComponent } from './components/informations/informations.component';
import { WorkshopCategoryComponent } from './components/workshop-category/workshop-category.component';

export const routes: Routes = [
  {
    path: 'les-ateliers-enfants-chez-vous',
    component: WorkshopCategoryComponent,
    data: {
      titleKey: 'WORKSHOP_CATEGORY.CHILDREN.TITLE',
      subtitleKey: 'WORKSHOP_CATEGORY.CHILDREN.SUBTITLE'
    }
  },
  {
    path: 'animations-adultes',
    component: WorkshopCategoryComponent,
    data: {
      titleKey: 'WORKSHOP_CATEGORY.ADULTS.TITLE',
      subtitleKey: 'WORKSHOP_CATEGORY.ADULTS.SUBTITLE'
    }
  },
  { path: '**', component: InformationsComponent }
];