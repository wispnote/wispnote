export class TextHelper {
  static quote(text: string): string {
    return JSON.stringify(text);
  }

  static keepStart(text: string, limit?: number): string {
    if (limit === undefined || text.length <= limit) {
      return text;
    }
    return `${text.slice(0, limit)}…`;
  }

  static keepEnd(text: string, limit?: number): string {
    if (limit === undefined || text.length <= limit) {
      return text;
    }
    return `…${text.slice(text.length - limit)}`;
  }
}
