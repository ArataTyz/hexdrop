import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Db, Skin } from '../../types';

export const db: Db = JSON.parse(readFileSync(join(__dirname, '../../../public/data/db.json'), 'utf8'));
export const byId = new Map<string, Skin>(db.skins.map((s) => [s.id, s]));
