import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ProjectMember, ProjectMemberDocument } from './schemas/member.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { InviteMemberDto, UpdateMemberRoleDto } from './dto/member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectModel(ProjectMember.name) private memberModel: Model<ProjectMemberDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getByProject(projectId: string, requesterId: string) {
    // Verify requester is a member
    const requester = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
    });
    if (!requester) throw new ForbiddenException('Not a member of this project');

    const members = await this.memberModel.find({
      projectId: new Types.ObjectId(projectId),
    });

    // Populate user info
    return Promise.all(
      members.map(async (member) => {
        const user = await this.userModel.findById(member.userId);
        return {
          id: (member as any)._id.toString(),
          projectId: member.projectId.toString(),
          userId: member.userId.toString(),
          userName: user?.name || 'Unknown',
          userEmail: user?.email || '',
          role: member.role,
        };
      }),
    );
  }

  async invite(projectId: string, requesterId: string, dto: InviteMemberDto) {
    // Only owner or admin can invite
    const requester = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
      role: { $in: ['owner', 'admin'] },
    });
    if (!requester) throw new ForbiddenException('Only owners and admins can invite members');

    // Find the user to invite
    const userToInvite = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
    });
    if (!userToInvite) {
      throw new NotFoundException(`No user found with email: ${dto.email}`);
    }

    // Check if already a member
    const existing = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: userToInvite._id,
    });
    if (existing) {
      throw new ConflictException('User is already a member of this project');
    }

    const member = await this.memberModel.create({
      projectId: new Types.ObjectId(projectId),
      userId: userToInvite._id,
      role: dto.role,
    });

    return {
      id: (member as any)._id.toString(),
      projectId: member.projectId.toString(),
      userId: member.userId.toString(),
      userName: userToInvite.name,
      userEmail: userToInvite.email,
      role: member.role,
    };
  }

  async updateRole(projectId: string, memberId: string, requesterId: string, dto: UpdateMemberRoleDto) {
    // Only owner can update roles
    const requester = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
      role: 'owner',
    });
    if (!requester) throw new ForbiddenException('Only the project owner can change roles');

    const member = await this.memberModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(memberId),
        projectId: new Types.ObjectId(projectId),
        role: { $ne: 'owner' }, // Cannot change owner's role
      },
      { role: dto.role },
      { new: true },
    );

    if (!member) throw new NotFoundException('Member not found or cannot modify owner role');

    const user = await this.userModel.findById(member.userId);

    return {
      id: (member as any)._id.toString(),
      projectId: member.projectId.toString(),
      userId: member.userId.toString(),
      userName: user?.name || 'Unknown',
      userEmail: user?.email || '',
      role: member.role,
    };
  }

  async remove(projectId: string, memberId: string, requesterId: string) {
    // Only owner can remove members
    const requester = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
      role: 'owner',
    });
    if (!requester) throw new ForbiddenException('Only the project owner can remove members');

    const member = await this.memberModel.findOne({
      _id: new Types.ObjectId(memberId),
      projectId: new Types.ObjectId(projectId),
      role: { $ne: 'owner' },
    });
    if (!member) throw new NotFoundException('Member not found or cannot remove owner');

    await this.memberModel.findByIdAndDelete(memberId);
    return { message: 'Member removed successfully' };
  }
}
