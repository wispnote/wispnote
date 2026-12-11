import { PageLayout } from './page-layout.js';

export class ErrorPage {
  static render(message: string): string {
    return PageLayout.render(
      'WispNote',
      `<h1>This did not work</h1>
<p>${PageLayout.escapeHtml(message)}</p>`
    );
  }
}
