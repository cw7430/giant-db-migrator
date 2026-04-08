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
  check,
} from 'drizzle-orm/pg-core';

import { timestampsForUpdate } from '../columns.helpers';
import { account } from './auth.schema';

export const employeeSchema = pgSchema('employee');

export const employeeRoleEnum = employeeSchema.enum('employee_role', [
  'DEPARTMENT_CHIEF',
  'TEAM_CHIEF',
  'EMPLOYEE',
  'LEFT',
]);

export const department = employeeSchema.table(
  'department',
  {
    departmentId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    departmentCode: varchar('department_code', { length: 255 }).notNull(),
    departmentName: varchar('department_name', { length: 255 }).notNull(),
  },
  (table) => [
    primaryKey({ name: 'pk_department', columns: [table.departmentId] }),
    unique('uq_department_code').on(table.departmentCode),
    unique('uq_department_department_name').on(table.departmentName),
  ],
);

export const team = employeeSchema.table(
  'team',
  {
    teamId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    teamCode: varchar('team_code', { length: 255 }).notNull(),
    departmentId: bigint('department_id', { mode: 'bigint' }).notNull(),
    teamName: varchar('team_name', { length: 255 }).notNull(),
  },
  (table) => [
    primaryKey({ name: 'pk_team', columns: [table.teamId] }),
    unique('uq_team_code').on(table.teamCode),
    unique('uq_team_team_name').on(table.teamName),
    foreignKey({
      name: 'fk_team_department',
      columns: [table.departmentId],
      foreignColumns: [department.departmentId],
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    index('ix_team_department').on(table.departmentId),
  ],
);

export const position = employeeSchema.table(
  'position',
  {
    positionId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    positionCode: varchar('position_code', { length: 255 }).notNull(),
    positionName: varchar('position_name', { length: 255 }).notNull(),
    basicSalary: bigint('basic_salary', { mode: 'bigint' }).notNull(),
    incentiveSalary: bigint('incentive_salary', { mode: 'bigint' }).notNull(),
  },
  (table) => [
    primaryKey({ name: 'pk_position', columns: [table.positionId] }),
    unique('uq_position_code').on(table.positionCode),
    unique('uq_position_position_name').on(table.positionName),
  ],
);

export const employeeProfile = employeeSchema.table(
  'profile',
  {
    employeeProfileId: bigint('id', { mode: 'bigint' }).notNull(),
    employeeCode: varchar('employee_code', { length: 255 }).notNull(),
    employeeName: varchar('employee_name', { length: 255 }).notNull(),
    teamId: bigint('team_id', { mode: 'bigint' }).notNull(),
    employeeRole: employeeRoleEnum('employee_role').notNull(),
    positionId: bigint('position_id', { mode: 'bigint' }).notNull(),
    createdBy: bigint('created_by', { mode: 'bigint' }).notNull(),
    updatedBy: bigint('updated_by', { mode: 'bigint' }).notNull(),
    ...timestampsForUpdate,
    leftAt: timestamp('left_at', {
      precision: 6,
      withTimezone: true,
    }),
  },
  (table) => [
    primaryKey({ name: 'pk_profile', columns: [table.employeeProfileId] }),
    foreignKey({
      name: 'fk_profile_account',
      columns: [table.employeeProfileId],
      foreignColumns: [account.accountId],
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    foreignKey({
      name: 'fk_profile_team',
      columns: [table.teamId],
      foreignColumns: [team.teamId],
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    foreignKey({
      name: 'fk_position',
      columns: [table.positionId],
      foreignColumns: [position.positionId],
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    unique('uq_employee_code').on(table.employeeCode),
    index('ix_profile_team').on(table.teamId),
    index('ix_position').on(table.positionId),
    index('ix_created_by').on(table.createdBy),
    index('ix_updated_by').on(table.updatedBy),
    index('ix_active_employee_created_at')
      .on(table.createdAt.desc())
      .where(sql`${table.employeeRole} <> 'LEFT'`),
    index('ix_left_employee_left_at')
      .on(table.leftAt.desc())
      .where(sql`${table.employeeRole} = 'LEFT'`),
    check(
      'ck_employee_left_state',
      sql`(
          (${table.employeeRole} <> 'LEFT' AND ${table.leftAt} IS NULL)
          OR
          (${table.employeeRole} = 'LEFT' AND ${table.leftAt} IS NOT NULL)
      )`,
    ),
  ],
);

export const employeeSerial = employeeSchema.table(
  'serial',
  {
    employeeSerialId: bigint('id', { mode: 'bigint' })
      .notNull()
      .generatedByDefaultAsIdentity(),
    employeeSerialName: varchar('serial_name', { length: 255 }).notNull(),
    employeeSerialValue: varchar('serial_value', { length: 255 }).notNull(),
  },
  (table) => [
    primaryKey({ name: 'pk_serial', columns: [table.employeeSerialId] }),
    unique('uq_serial_name').on(table.employeeSerialName),
  ],
);
