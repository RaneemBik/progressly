import { IsEmail, IsEnum } from 'class-validator';

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(['admin', 'member'])
  role: 'admin' | 'member';
}

export class UpdateMemberRoleDto {
  @IsEnum(['admin', 'member'])
  role: 'admin' | 'member';
}
