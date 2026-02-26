# Library Manager - Angular Application

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the backend server (in the `server` folder):
```bash
cd server && npm start
```
The API runs on http://localhost:3001

3. Start the Angular app:
```bash
ng serve
```
Open http://localhost:4200

## Test Credentials

**Librarian:** admin / admin123  
**Regular User:** user1 / user123

## Architecture Overview

- **Standalone components** throughout — no AppModule
- **Lazy loading** on all feature routes via `loadChildren` / `loadComponent`
- **HTTP interceptors** registered in `app.config.ts` via `provideHttpClient(withInterceptors(...))`
- **`takeUntil(destroy$)`** pattern in every component with manual subscriptions
- **`OnPush`** change detection on `BookCardComponent` and `LoadingSpinnerComponent`
- **`BehaviorSubject`** in `AuthService` for reactive user state; session persisted in `localStorage`
- **`fromEvent` + `debounceTime` + `distinctUntilChanged` + `switchMap`** on search input
- **`HttpParams`** used for search query — no string concatenation
- **`async pipe`** used in book-list for observables
- **`catchError` + `retry(1)`** in `BookService.getAll()`
- **`paramMap` observable** (reactive) used for book detail route parameter
- **Template-driven forms** (login, register) with `ngModel` + validation messages
- **Reactive form** (book-form) with `FormBuilder`, `Validators`, `patchValue` for edit mode
- **`trackBy`** on every `*ngFor`
- **Custom directives:** `appHighlight` (attribute), `*appRole` (structural)
- **Custom pipes:** `daysUntil`, `overdueStatus`, `truncate`
- **No `any` types** — all HTTP responses typed with interfaces from `app/models/`
