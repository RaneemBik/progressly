import { Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { MembersService } from './members.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('invites')
export class InvitesController {
  constructor(private membersService: MembersService) {}

  @Get(':token')
  async getInvite(@Param('token') token: string) {
    return this.membersService.getInviteByToken(token);
  }

  @Post(':token/accept')
  @UseGuards(JwtAuthGuard)
  async acceptInvite(@Param('token') token: string, @Request() req) {
    return this.membersService.acceptInvite(token, req.user.id, req.user.email);
  }
}
