import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { ProjectMember, ProjectMemberDocument } from '../members/schemas/member.schema';
import { Task, TaskDocument } from '../tasks/schemas/task.schema';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    @InjectModel(ProjectMember.name) private memberModel: Model<ProjectMemberDocument>,
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
  ) {}

  async create(userId: string, dto: CreateProjectDto) {
    const project = await this.projectModel.create({
      name: dto.name,
      description: dto.description || '',
      ownerId: new Types.ObjectId(userId),
    });

    // Auto-add creator as owner member
    await this.memberModel.create({
      projectId: project._id,
      userId: new Types.ObjectId(userId),
      role: 'owner',
    });

    return this.formatProject(project, 0, 1);
  }

  async findAllForUser(userId: string) {
    // Find all projects where user is a member
    const memberships = await this.memberModel.find({
      userId: new Types.ObjectId(userId),
    });

    const projectIds = memberships.map((m) => m.projectId);
    const projects = await this.projectModel.find({ _id: { $in: projectIds } });

    // Get counts for each project
    const formatted = await Promise.all(
      projects.map(async (project) => {
        const [taskCount, memberCount] = await Promise.all([
          this.taskModel.countDocuments({ projectId: project._id }),
          this.memberModel.countDocuments({ projectId: project._id }),
        ]);
        return this.formatProject(project, taskCount, memberCount);
      }),
    );

    return formatted;
  }

  async findById(projectId: string, userId: string) {
    const project = await this.projectModel.findById(projectId);
    if (!project) throw new NotFoundException('Project not found');

    await this.checkMembership(projectId, userId);

    const [taskCount, memberCount] = await Promise.all([
      this.taskModel.countDocuments({ projectId: project._id }),
      this.memberModel.countDocuments({ projectId: project._id }),
    ]);

    return this.formatProject(project, taskCount, memberCount);
  }

  async update(projectId: string, userId: string, dto: UpdateProjectDto) {
    await this.checkOwnerOrAdmin(projectId, userId);

    const project = await this.projectModel.findByIdAndUpdate(
      projectId,
      { $set: dto },
      { new: true },
    );
    if (!project) throw new NotFoundException('Project not found');

    const [taskCount, memberCount] = await Promise.all([
      this.taskModel.countDocuments({ projectId: project._id }),
      this.memberModel.countDocuments({ projectId: project._id }),
    ]);

    return this.formatProject(project, taskCount, memberCount);
  }

  async delete(projectId: string, userId: string) {
    await this.checkOwnerOrAdmin(projectId, userId);

    await Promise.all([
      this.projectModel.findByIdAndDelete(projectId),
      this.memberModel.deleteMany({ projectId: new Types.ObjectId(projectId) }),
      this.taskModel.deleteMany({ projectId: new Types.ObjectId(projectId) }),
    ]);

    return { message: 'Project deleted successfully' };
  }

  async checkMembership(projectId: string, userId: string) {
    const member = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(userId),
    });
    if (!member) throw new ForbiddenException('You are not a member of this project');
    return member;
  }

  async checkOwnerOrAdmin(projectId: string, userId: string) {
    const member = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(userId),
      role: { $in: ['owner', 'admin'] },
    });
    if (!member) throw new ForbiddenException('Insufficient permissions');
    return member;
  }

  async checkOwner(projectId: string, userId: string) {
    const member = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(userId),
      role: 'owner',
    });
    if (!member) throw new ForbiddenException('Only the project owner can perform this action');
    return member;
  }

  private formatProject(project: ProjectDocument, taskCount: number, memberCount: number) {
    const obj = project.toJSON() as any;
    return {
      ...obj,
      taskCount,
      memberCount,
    };
  }
}
