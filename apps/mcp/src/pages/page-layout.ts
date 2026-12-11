const STYLES = `
  :root {
    --bg: #f7f6f3; --panel: #ffffff; --fg: #1a1a1a; --muted: #6b6b6b; --line: #e3e1dc;
    --accent: #352f2a; --accent-fg: #f7f7f5; --warn-bg: #fbf1dc; --warn-fg: #6b4a00;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #121212; --panel: #1b1b1b; --fg: #f2f2f2; --muted: #9a9a9a; --line: #2a2a2a;
      --accent: #edede9; --accent-fg: #1a1a1a; --warn-bg: #33290f; --warn-fg: #f2cf85;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    padding: 24px; background: var(--bg); color: var(--fg); font-size: 15px; line-height: 1.5;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Inter, sans-serif;
  }
  main {
    width: 100%; max-width: 400px; padding: 32px; background: var(--panel);
    border: 1px solid var(--line); border-radius: 14px;
  }
  .brand { font-weight: 600; font-size: 14px; color: var(--muted); margin: 0 0 20px; }
  h1 { font-size: 20px; line-height: 1.3; margin: 0 0 8px; }
  p { margin: 0 0 16px; color: var(--muted); }
  form { margin: 0; }
  label { display: block; font-size: 13px; font-weight: 500; margin: 0 0 6px; }
  input[type="email"], input[type="password"] {
    width: 100%; padding: 10px 12px; margin: 0 0 14px; font: inherit; color: var(--fg);
    background: var(--bg); border: 1px solid var(--line); border-radius: 8px;
  }
  .button {
    display: block; width: 100%; padding: 10px 14px; font: inherit; font-weight: 500;
    text-align: center; text-decoration: none; cursor: pointer; border-radius: 8px;
    border: 1px solid var(--accent); background: var(--accent); color: var(--accent-fg);
  }
  .button.secondary { background: transparent; color: var(--fg); border-color: var(--line); }
  .button + .button, form + form { margin-top: 10px; }
  .button.google {
    display: flex; align-items: center; justify-content: center; gap: 10px; height: 40px;
    padding: 0 12px; font-family: Roboto, Arial, sans-serif; font-size: 14px; line-height: 20px;
    background: #ffffff; color: #1f1f1f; border-color: #747775;
  }
  .button.google svg { flex: none; }
  @media (prefers-color-scheme: dark) {
    .button.google { background: #131314; color: #e3e3e3; border-color: #8e918f; }
  }
  .divider { margin: 18px 0; text-align: center; font-size: 13px; color: var(--muted); }
  .notice {
    padding: 10px 12px; margin: 0 0 16px; border-radius: 8px; font-size: 14px;
    background: var(--warn-bg); color: var(--warn-fg);
  }
  .permission {
    display: flex; gap: 10px; align-items: flex-start; padding: 12px; margin: 0 0 16px;
    border: 1px solid var(--line); border-radius: 8px; font-weight: 400; font-size: 14px;
  }
  .permission input { margin-top: 3px; }
  .details { font-size: 13px; color: var(--muted); margin: 16px 0 0; }
  .details strong { color: var(--fg); font-weight: 500; }
`;

export class PageLayout {
  static escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  static render(title: string, body: string): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${PageLayout.escapeHtml(title)}</title>
<style>${STYLES}</style>
</head>
<body>
<main>
<p class="brand">WispNote</p>
${body}
</main>
</body>
</html>`;
  }
}
