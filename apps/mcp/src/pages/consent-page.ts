import { ToolScope } from '../models/tool-model.js';
import { PageLayout } from './page-layout.js';

type TConsentPage = {
  appName: string;
  redirectHost: string;
  memberEmail: string;
  scopes: ToolScope[];
  csrfToken: string;
  errorMessage?: string;
};

const SCOPE_LABELS: Record<ToolScope, string> = {
  [ToolScope.NOTES_READ]: 'Read your notes, highlights, sources and note groups',
  [ToolScope.NOTES_WRITE]: 'Save new notes and add notes to groups',
};

export class ConsentPage {
  static render(page: TConsentPage): string {
    const notice = page.errorMessage
      ? `<div class="notice" role="alert">${PageLayout.escapeHtml(page.errorMessage)}</div>`
      : '';
    const permissions = page.scopes
      .map(
        (scope) => `<label class="permission">
<input type="checkbox" name="scope" value="${PageLayout.escapeHtml(scope)}" checked>
<span>${PageLayout.escapeHtml(SCOPE_LABELS[scope])}</span>
</label>`
      )
      .join('\n');

    return PageLayout.render(
      'Connect to WispNote',
      `<h1>${PageLayout.escapeHtml(page.appName)} wants to use your WispNote</h1>
<p>Choose what it is allowed to do.</p>
${notice}
<form method="post" action="/oauth/consent">
<input type="hidden" name="csrf_token" value="${PageLayout.escapeHtml(page.csrfToken)}">
${permissions}
<button class="button" type="submit" name="decision" value="approve">Allow</button>
<button class="button secondary" type="submit" name="decision" value="deny">Cancel</button>
</form>
<p class="details">Signed in as <strong>${PageLayout.escapeHtml(page.memberEmail)}</strong>.<br>
You will be sent back to <strong>${PageLayout.escapeHtml(page.redirectHost)}</strong>.</p>`
    );
  }
}
