import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { ProjectMember, ProjectMemberDocument } from '../members/schemas/member.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateTaskDto, UpdateTaskDto, AddDependencyDto } from './dto/task.dto';
import { DependencyValidatorService } from './services/dependency-validator.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    @InjectModel(ProjectMember.name) private memberModel: Model<ProjectMemberDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private dependencyValidator: DependencyValidatorService,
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

    // Validate dependencies if provided
    const dependsOn = dto.dependsOn?.map(id => new Types.ObjectId(id)) || [];
    if (dependsOn.length > 0) {
      await this.dependencyValidator.validateDependencies(projectId, new Types.ObjectId().toString(), dto.dependsOn);
    }

    const taskData: any = {
      projectId: new Types.ObjectId(projectId),
      title: dto.title,
      description: dto.description || '',
      status: dto.status || 'todo',
      priority: dto.priority || 'medium',
      assigneeId: dto.assigneeId ? new Types.ObjectId(dto.assigneeId) : null,
      dependsOn: dependsOn,
      isBlocked: dependsOn.length > 0,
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

    // Members can only update assignment and status.
    const requesterMembership = await this.memberModel.findOne({
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(requesterId),
    });

    if (requesterMembership.role === 'member') {
      if (dto.title || dto.description || dto.priority || dto.dependsOn) {
        const filteredDto: UpdateTaskDto = {
          status: dto.status,
          assigneeId: dto.assigneeId,
        };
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

    if (dto.dependsOn !== undefined) {
      await this.dependencyValidator.validateDependencies(projectId, taskId, dto.dependsOn);
      updateData.dependsOn = dto.dependsOn.map(id => new Types.ObjectId(id));
      updateData.isBlocked = dto.dependsOn.length > 0;
    }

    const updated = await this.taskModel.findByIdAndUpdate(
      taskId,
      { $set: updateData },
      { new: true },
    );

    // Update blocked status for all tasks in the project
    await this.dependencyValidator.updateBlockedStatus(projectId);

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

    // Remove this task from any other task's dependencies
    await this.taskModel.updateMany(
      { projectId: new Types.ObjectId(projectId), dependsOn: new Types.ObjectId(taskId) },
      { $pull: { dependsOn: new Types.ObjectId(taskId) } }
    );

    return { message: 'Task deleted successfully' };
  }

  async addDependency(projectId: string, taskId: string, requesterId: string, dto: AddDependencyDto) {
    await this.checkMembership(projectId, requesterId);

    const task = await this.taskModel.findOne({
      _id: new Types.ObjectId(taskId),
      projectId: new Types.ObjectId(projectId),
    });
    if (!task) throw new NotFoundException('Task not found');

    const depTaskId = new Types.ObjectId(dto.dependsOnTaskId);
    
    // Check if dependency already exists
    if (task.dependsOn?.some(id => id.toString() === dto.dependsOnTaskId)) {
      throw new BadRequestException('This dependency already exists');
    }

    // Validate the new dependency
    await this.dependencyValidator.validateDependencies(projectId, taskId, [dto.dependsOnTaskId]);

    // Add the dependency
    const updated = await this.taskModel.findByIdAndUpdate(
      taskId,
      {
        $push: { dependsOn: depTaskId },
        $set: { isBlocked: true },
      },
      { new: true }
    );

    await this.dependencyValidator.updateBlockedStatus(projectId);
    return this.formatTask(updated);
  }

  async removeDependency(projectId: string, taskId: string, requesterId: string, dependencyId: string) {
    await this.checkMembership(projectId, requesterId);

    const task = await this.taskModel.findOne({
      _id: new Types.ObjectId(taskId),
      projectId: new Types.ObjectId(projectId),
    });
    if (!task) throw new NotFoundException('Task not found');

    const updated = await this.taskModel.findByIdAndUpdate(
      taskId,
      { $pull: { dependsOn: new Types.ObjectId(dependencyId) } },
      { new: true }
    );

    await this.dependencyValidator.updateBlockedStatus(projectId);
    return this.formatTask(updated);
  }

  async getDependencyGraph(projectId: string, requesterId: string) {
    await this.checkMembership(projectId, requesterId);

    const tasks = await this.taskModel.find({
      projectId: new Types.ObjectId(projectId),
    }).lean();

    const nodes = await Promise.all(
      tasks.map(async (task) => ({
        id: task._id.toString(),
        label: task.title,
        status: task.status,
        priority: task.priority,
        isBlocked: task.isBlocked,
        assigneeId: task.assigneeId?.toString() || null,
      }))
    );

    const edges = [];
    for (const task of tasks) {
      if (task.dependsOn && task.dependsOn.length > 0) {
        for (const depId of task.dependsOn) {
          edges.push({
            from: depId.toString(),
            to: task._id.toString(),
            label: 'depends on',
          });
        }
      }
    }

    return { nodes, edges };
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
