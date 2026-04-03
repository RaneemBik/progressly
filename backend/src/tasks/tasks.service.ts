import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { ProjectMember, ProjectMemberDocument } from '../members/schemas/member.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    @InjectModel(ProjectMember.name) private memberModel: Model<ProjectMemberDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getByProject(projectId: string, requesterId: string) {
    await this.checkMembership(projectId, requesterId);

    const tasks = await this.taskModel.find({
      projectId: new Types.ObjectId(projectId),
    });

    return Promise.all(tasks.map((task) => this.formatTask(task)));
  }

  async create(projectId: string, requesterId: string, dto: CreateTaskDto) {
    // Owner/admin can create tasks; members can also create
    await this.checkMembership(projectId, requesterId);

    const taskData: any = {
      projectId: new Types.ObjectId(projectId),
      title: dto.title,
      description: dto.description || '',
      status: dto.status || 'todo',
      priority: dto.priority || 'medium',
      assigneeId: dto.assigneeId ? new Types.ObjectId(dto.assigneeId) : null,
    };

    const task = await this.taskModel.create(taskData);
    return this.formatTask(task);
  }

  async update(projectId: string, taskId: string, requesterId: string, dto: UpdateTaskDto) {
    await this.checkMembership(projectId, requesterId);

    const task = await this.taskModel.findOne({
      _id: new Types.ObjectId(taskId),
      projectId: new Types.ObjectId(projectId),
    });
    if (!task) throw new NotFoundException('Task not found');

    // Members can only update tasks assigned to them (status only)
    const requesterMembership = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
    });

    if (requesterMembership.role === 'member') {
      // Members can only update status of their assigned tasks
      const assigneeId = task.assigneeId?.toString();
      if (assigneeId !== requesterId) {
        throw new ForbiddenException('Members can only update their own assigned tasks');
      }
      // Only allow status updates for members
      if (dto.title || dto.description || dto.priority || dto.assigneeId !== undefined) {
        // Allow owner/admin fields only for owner/admin
        const filteredDto: UpdateTaskDto = { status: dto.status };
        dto = filteredDto;
      }
    }

    const updateData: any = {};
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.assigneeId !== undefined) {
      updateData.assigneeId = dto.assigneeId ? new Types.ObjectId(dto.assigneeId) : null;
    }

    const updated = await this.taskModel.findByIdAndUpdate(
      taskId,
      { $set: updateData },
      { new: true },
    );

    return this.formatTask(updated);
  }

  async delete(projectId: string, taskId: string, requesterId: string) {
    // Only owner or admin can delete tasks
    const membership = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
      role: { $in: ['owner', 'admin'] },
    });
    if (!membership) throw new ForbiddenException('Only owners and admins can delete tasks');

    const task = await this.taskModel.findOneAndDelete({
      _id: new Types.ObjectId(taskId),
      projectId: new Types.ObjectId(projectId),
    });
    if (!task) throw new NotFoundException('Task not found');

    return { message: 'Task deleted successfully' };
  }

  private async checkMembership(projectId: string, userId: string) {
    const member = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(userId),
    });
    if (!member) throw new ForbiddenException('You are not a member of this project');
    return member;
  }

  private async formatTask(task: TaskDocument) {
    const obj = task.toJSON() as any;
    let assigneeName: string | undefined;

    if (obj.assigneeId) {
      const user = await this.userModel.findById(obj.assigneeId);
      assigneeName = user?.name;
    }

    return {
      ...obj,
      assigneeName: assigneeName || null,
    };
  }
}
