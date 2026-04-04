import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from '../schemas/task.schema';

@Injectable()
export class DependencyValidatorService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  async validateDependencies(projectId: string, taskId: string, dependsOn: string[]): Promise<void> {
    if (!dependsOn || dependsOn.length === 0) {
      return;
    }

    const taskIdObj = new Types.ObjectId(taskId);
    const projectIdObj = new Types.ObjectId(projectId);

    // Check if any dependency is the task itself
    if (dependsOn.includes(taskId)) {
      throw new BadRequestException('A task cannot depend on itself');
    }

    // Validate all dependencies exist and belong to the same project
    const validDependencies = await this.taskModel.find({
      _id: { $in: dependsOn.map(id => new Types.ObjectId(id)) },
      projectId: projectIdObj,
    });

    if (validDependencies.length !== dependsOn.length) {
      throw new BadRequestException('Some dependency tasks do not exist or belong to a different project');
    }

    // Check for circular dependencies
    await this.checkCircularDependencies(projectIdObj, taskIdObj, dependsOn);
  }

  private async checkCircularDependencies(
    projectId: Types.ObjectId,
    taskId: Types.ObjectId,
    newDependencies: string[],
  ): Promise<void> {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    // Get current task's dependencies
    const task = await this.taskModel.findById(taskId);
    const currentDeps = task?.dependsOn?.map(id => id.toString()) || [];

    // Check if adding new dependencies would create a cycle
    for (const depId of newDependencies) {
      const hasCycle = await this.hasCycleDFS(
        projectId,
        taskId.toString(),
        depId,
        visited,
        recursionStack,
      );
      if (hasCycle) {
        throw new BadRequestException(
          'Adding this dependency would create a circular dependency',
        );
      }
    }
  }

  private async hasCycleDFS(
    projectId: Types.ObjectId,
    sourceTaskId: string,
    currentTaskId: string,
    visited: Set<string>,
    recursionStack: Set<string>,
  ): Promise<boolean> {
    if (recursionStack.has(currentTaskId)) {
      return true; // Cycle detected
    }

    if (visited.has(currentTaskId)) {
      return false; // Already explored, no cycle from here
    }

    visited.add(currentTaskId);
    recursionStack.add(currentTaskId);

    const task = await this.taskModel.findById(new Types.ObjectId(currentTaskId));
    const dependencies = task?.dependsOn?.map(id => id.toString()) || [];

    for (const depId of dependencies) {
      // If any dependency leads back to the source, we have a cycle
      if (depId === sourceTaskId) {
        return true;
      }

      const hasCycle = await this.hasCycleDFS(projectId, sourceTaskId, depId, visited, recursionStack);
      if (hasCycle) {
        return true;
      }
    }

    recursionStack.delete(currentTaskId);
    return false;
  }

  async updateBlockedStatus(projectId: string): Promise<void> {
    const projectIdObj = new Types.ObjectId(projectId);

    // Get all tasks in the project
    const tasks = await this.taskModel.find({ projectId: projectIdObj });

    for (const task of tasks) {
      if (!task.dependsOn || task.dependsOn.length === 0) {
        // No dependencies, cannot be blocked
        task.isBlocked = false;
      } else {
        // Check if any dependency is not completed
        const incompleteDeps = await this.taskModel.countDocuments({
          _id: { $in: task.dependsOn },
          status: { $ne: 'done' },
        });
        task.isBlocked = incompleteDeps > 0;
      }
      await task.save();
    }
  }
}
