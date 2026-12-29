import { Route } from '@angular/router';
import { Buyers } from './buyers/buyers';
import { Dispatches } from './dispatches/dispatches';

export const appRoutes: Route[] = [
  { path: '', redirectTo: 'buyers', pathMatch: 'full' },
  { path: 'buyers', component: Buyers },
  { path: 'dispatches', component: Dispatches },
];