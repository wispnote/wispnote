import { escapeHtml, renderPage } from './page-layout.js';

export function renderErrorPage(message: string): string {
  return renderPage(
    'WispNote',
    `<h1>This did not work</h1>
<p>${escapeHtml(message)}</p>`
  );
}
