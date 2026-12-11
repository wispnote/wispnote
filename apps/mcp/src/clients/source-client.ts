import type { TPage } from '../models/page-model.js';
import type { TSource, TSourceListParams } from '../models/source-model.js';
import { BackendHelper } from '../utils/backend-helper.js';

export class SourceClient {
  static getSources(accessToken: string, params: TSourceListParams): Promise<TPage<TSource>> {
    return BackendHelper.get<TPage<TSource>>(accessToken, '/v1/sources', { ...params });
  }
}
