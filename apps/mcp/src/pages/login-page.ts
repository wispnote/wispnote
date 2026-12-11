import { PageLayout } from './page-layout.js';

type TLoginPage = {
  appName: string;
  csrfToken: string;
  isGoogleEnabled: boolean;
  email?: string;
  errorMessage?: string;
};

const GOOGLE_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
</svg>`;

export class LoginPage {
  static render(page: TLoginPage): string {
    const notice = page.errorMessage
      ? `<div class="notice" role="alert">${PageLayout.escapeHtml(page.errorMessage)}</div>`
      : '';
    const google = page.isGoogleEnabled
      ? `<a class="button google" href="/oauth/google">${GOOGLE_ICON}<span>Continue with Google</span></a>
<div class="divider">or</div>`
      : '';
    const submitClass = page.isGoogleEnabled ? 'button secondary' : 'button';

    return PageLayout.render(
      'Sign in to WispNote',
      `<h1>Sign in to connect ${PageLayout.escapeHtml(page.appName)}</h1>
<p>Use the same account as in the WispNote app.</p>
${notice}
${google}
<form method="post" action="/oauth/login">
<input type="hidden" name="csrf_token" value="${PageLayout.escapeHtml(page.csrfToken)}">
<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="username" required value="${PageLayout.escapeHtml(page.email ?? '')}">
<label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required>
<button class="${submitClass}" type="submit">Sign in</button>
</form>`
    );
  }
}
