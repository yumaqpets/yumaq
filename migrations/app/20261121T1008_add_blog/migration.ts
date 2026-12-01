#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/92e7c5ef0f414b4dd023fb26ba49dce1e6d397d4ecdebe18fd23ab180cdb0465/contract';
import startContract from '../../snapshots/92e7c5ef0f414b4dd023fb26ba49dce1e6d397d4ecdebe18fd23ab180cdb0465/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fb0743e10f882d13b3d87b4b95e228938b207b2f695b517cb02d97802af06ed7/contract';
import endContract from '../../snapshots/fb0743e10f882d13b3d87b4b95e228938b207b2f695b517cb02d97802af06ed7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'BlogPost',
        columns: [
          col('active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('author', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('excerpt', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('publishedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('seoDescription', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('seoTitle', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'BlogPost',
        constraint: 'BlogPost_slug_key',
        columns: ['slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BlogPost',
        index: 'BlogPost_active_publishedAt_idx_f452c7ef',
        columns: ['active', 'publishedAt'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
