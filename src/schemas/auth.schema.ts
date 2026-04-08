import { sql } from 'drizzle-orm';
import {
  pgSchema,
  bigint,
  varchar,
  timestamp,
  primaryKey,
  foreignKey,
  unique,
  index,
  uniqueIndex,
  check,
} from 'drizzle-orm/pg-core';

import { timestampsForSoftDelete } from '../columns.helpers';

export const authSchema = pgSchema('auth');

export const authRoleEnum = authSchema.enum('auth_role', [
  'USER',
  'ADMIN',
  'LEFT',
]);

export const account = authSchema.table(
  'account',
  {
    accountId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    userName: varchar('user_name', { length: 25 }),
    passwordHash: varchar('password_hash', { length: 255 }),
    phoneNumber: varchar('phone_number', { length: 15 }),
    email: varchar('email', { length: 255 }),
    authRole: authRoleEnum('auth_role').notNull(),
    ...timestampsForSoftDelete,
  },
  (table) => [
    primaryKey({ name: 'pk_account', columns: [table.accountId] }),
    uniqueIndex('uq_user_name')
      .on(table.userName)
      .where(sql`${table.authRole} <> 'LEFT'`),
    index('ix_active_user_created_at')
      .on(table.createdAt.desc())
      .where(sql`${table.authRole} <> 'LEFT'`),
    index('ix_delete_user_deleted_at')
      .on(table.deletedAt.desc())
      .where(sql`${table.authRole} = 'LEFT'`),
    check(
      'ck_user_deleted_state',
      sql`(
          (${table.authRole} <> 'LEFT' AND ${table.deletedAt} IS NULL)
          OR
          (${table.authRole} = 'LEFT' AND ${table.deletedAt} IS NOT NULL)
      )`,
    ),
  ],
);

export const refreshToken = authSchema.table(
  'refresh_token',
  {
    refreshTokenId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    accountId: bigint('account_id', { mode: 'bigint' }).notNull(),
    token: varchar('token', { length: 255 }).notNull(),
    expiresAt: timestamp('expires_at', {
      precision: 6,
      withTimezone: true,
    }).notNull(),
  },
  (table) => [
    primaryKey({ name: 'pk_refresh_token', columns: [table.refreshTokenId] }),
    foreignKey({
      name: 'fk_refresh_token_user',
      columns: [table.accountId],
      foreignColumns: [account.accountId],
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    index('ix_refresh_token_user').on(table.accountId),
    unique('uq_active_refresh_token').on(table.token),
    index('ix_refresh_token_expire').on(table.expiresAt),
  ],
);