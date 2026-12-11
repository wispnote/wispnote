import type { TOauthApp, TOauthAppCreateParams } from '../models/oauth-model.js';
import { DatabaseClient } from './database-client.js';

const APP_COLUMNS = `
  id,
  name,
  redirect_uris AS "redirectUris",
  created_at AS "createdAt"
`;

export class OauthAppClient {
  static async createApp(app: TOauthAppCreateParams): Promise<void> {
    await DatabaseClient.query(
      `INSERT INTO oauth_app (id, name, redirect_uris) VALUES ($1, $2, $3)`,
      [app.id, app.name, app.redirectUris]
    );
  }

  static async getAppById(id: string): Promise<TOauthApp | undefined> {
    const rows = await DatabaseClient.query<TOauthApp>(
      `SELECT ${APP_COLUMNS} FROM oauth_app WHERE id = $1`,
      [id]
    );

    return rows[0];
  }
}
