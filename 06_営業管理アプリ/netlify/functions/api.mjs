import { getStore } from '@netlify/blobs';
import { handle } from '../lib/core.mjs';
// 保存先は Netlify Blobs（サイト専用の保存領域）。再デプロイしても消えません
export default req => handle(req, { store: getStore({ name: 'sales', consistency: 'strong' }) });
export const config = { path: '/api/*' };
