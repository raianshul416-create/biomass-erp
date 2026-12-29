import { Route } from '@angular/router';
import { Buyers } from './buyers/buyers';

export const appRoutes: Route[] = [
  { path: '', redirectTo: 'buyers', pathMatch: 'full' },
  { path: 'buyers', component: Buyers },
];