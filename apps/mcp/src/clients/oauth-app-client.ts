import type { TOauthApp } from '../models/oauth-model.js';
import database from '../utils/database.js';

const APP_COLUMNS = `
  id,
  name,
  redirect_uris AS "redirectUris",
  created_at AS "createdAt"
`;

export class OauthAppClient {
  static async createApp(
    id: string,
    name: string | undefined,
    redirectUris: string[]
  ): Promise<TOauthApp> {
    const { rows } = await database.query<TOauthApp>(
      `INSERT INTO oauth_app (id, name, redirect_uris)
       VALUES ($1, $2, $3)
       RETURNING ${APP_COLUMNS}`,
      [id, name, redirectUris]
    );

    return rows[0];
  }

  static async getAppById(id: string): Promise<TOauthApp | undefined> {
    const { rows } = await database.query<TOauthApp>(
      `SELECT ${APP_COLUMNS} FROM oauth_app WHERE id = $1`,
      [id]
    );

    return rows[0];
  }
}
