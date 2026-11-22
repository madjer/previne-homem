import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { environment } from './environments/environment';
import { AppComponent } from './app/app';
import { provideFirestore } from '@angular/fire/firestore';
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { provideFunctions, getFunctions } from '@angular/fire/functions';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, {
  providers: [
    ...appConfig.providers,
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => initializeFirestore(getApp(), { localCache: persistentLocalCache() })),
    provideFunctions(() => getFunctions(undefined, 'southamerica-east1')),
  ]
});
