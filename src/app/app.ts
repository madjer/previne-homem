import { Component, OnInit } from '@angular/core';
import { RouterModule, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { NavBarComponent } from './shared/components/nav-bar/nav-bar';
import { DemoBannerComponent } from './shared/components/demo-banner/demo-banner';
import { DemoService } from './core/services/demo.service';

const PUBLIC_ROUTES = ['/login', '/acesso', '/boas-vindas', '/termos', '/demo', '/painel-enfermeira'];

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [RouterModule, RouterOutlet, CommonModule, NavBarComponent, DemoBannerComponent],
  template: `
    <app-demo-banner *ngIf="isDemoMode"></app-demo-banner>
    <div [style.paddingTop]="isDemoMode ? '40px' : '0'">
      <router-outlet></router-outlet>
    </div>
    <app-nav-bar *ngIf="showNav"></app-nav-bar>
  `
})
export class AppComponent implements OnInit {
  showNav = false;
  get isDemoMode() { return this.demo.isDemoMode; }

  constructor(private router: Router, private demo: DemoService) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.showNav = !PUBLIC_ROUTES.some(r => e.urlAfterRedirects.startsWith(r));
      });
  }
}
