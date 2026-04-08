import { eq, ne, sql } from 'drizzle-orm';
import {
  employeeSchema,
  employeeProfile,
  department,
  team,
  position,
} from './employee.schema';
import { authSchema, account } from './auth.schema';
import { alias } from 'drizzle-orm/pg-core';

export const authView = authSchema.view('auth_view').as((db) =>
  db
    .select({
      accountId: account.accountId,
      passwordHash: account.passwordHash,
      userName: account.userName,
      authRole: account.authRole,
      phoneNumber: account.phoneNumber,
      email: account.email,
      employeeCode: employeeProfile.employeeCode,
      employeeName: employeeProfile.employeeName,
      employeeRole: employeeProfile.employeeRole,
      positionCode: position.positionCode,
      positionName: position.positionName,
      departmentCode: department.departmentCode,
      departmentName: department.departmentName,
      teamCode: team.teamCode,
      teamName: team.teamName,
    })
    .from(account)
    .innerJoin(
      employeeProfile,
      eq(account.accountId, employeeProfile.employeeProfileId),
    )
    .innerJoin(position, eq(employeeProfile.positionId, position.positionId))
    .innerJoin(team, eq(employeeProfile.teamId, team.teamId))
    .innerJoin(department, eq(team.departmentId, department.departmentId))
    .where(ne(account.authRole, 'LEFT')),
);

const createdProfile = alias(employeeProfile, 'epc');
const updatedProfile = alias(employeeProfile, 'epu');

export const employeeProfileView = employeeSchema
  .view('employee_profile_view')
  .as((db) =>
    db
      .select({
        employeeId: employeeProfile.employeeProfileId,
        employeeCode: employeeProfile.employeeCode,
        employeeName: employeeProfile.employeeName,
        employeeRole: employeeProfile.employeeRole,
        positionCode: position.positionCode,
        positionName: position.positionName,
        departmentCode: department.departmentCode,
        departmentName: department.departmentName,
        teamCode: team.teamCode,
        teamName: team.teamName,
        phoneNumber: account.phoneNumber,
        email: account.email,
        createdBy: employeeProfile.createdBy,
        createdEmployeeName: sql`${createdProfile.employeeName}`.as(
          'created_employee_name',
        ),
        updatedBy: employeeProfile.updatedBy,
        updatedEmployeeName: sql`${updatedProfile.employeeName}`.as(
          'updated_employee_name',
        ),
        createdAt: employeeProfile.createdAt,
        updatedAt: employeeProfile.updatedAt,
        leftAt: employeeProfile.leftAt,
      })
      .from(employeeProfile)
      .innerJoin(
        account,
        eq(account.accountId, employeeProfile.employeeProfileId),
      )
      .innerJoin(position, eq(position.positionId, employeeProfile.positionId))
      .innerJoin(team, eq(team.teamId, employeeProfile.teamId))
      .innerJoin(department, eq(department.departmentId, team.departmentId))
      .leftJoin(
        createdProfile,
        eq(createdProfile.employeeProfileId, employeeProfile.createdBy),
      )
      .leftJoin(
        updatedProfile,
        eq(updatedProfile.employeeProfileId, employeeProfile.updatedBy),
      ),
  );
