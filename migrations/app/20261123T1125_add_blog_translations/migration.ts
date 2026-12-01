#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8daae04f83deb5a9dec1f456707e1232a277d1c5d61f15f201c9ccdd61a27e7a/contract';
import endContract from '../../snapshots/8daae04f83deb5a9dec1f456707e1232a277d1c5d61f15f201c9ccdd61a27e7a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/fb0743e10f882d13b3d87b4b95e228938b207b2f695b517cb02d97802af06ed7/contract';
import startContract from '../../snapshots/fb0743e10f882d13b3d87b4b95e228938b207b2f695b517cb02d97802af06ed7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'BlogPostTranslation',
        columns: [
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('excerpt', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('locale', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('postId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('seoDescription', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('seoTitle', 'text', { codecRef: { codecId: 'pg/text@1' } }),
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
        table: 'BlogPostTranslation',
        constraint: 'BlogPostTranslation_postId_locale_key',
        columns: ['postId', 'locale'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BlogPostTranslation',
        index: 'BlogPostTranslation_postId_idx_a7a72715',
        columns: ['postId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BlogPostTranslation',
        foreignKey: {
          name: 'BlogPostTranslation_postId_fkey',
          columns: ['postId'],
          references: { schema: 'public', table: 'BlogPost', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
