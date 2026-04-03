import { Response } from "express";
import { z } from "zod";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middleware/auth";
import { TaskStatus, Priority } from "@prisma/client";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(Priority).optional(),
  dueDate: z.string().datetime().optional().nullable(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().optional().nullable(),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(Priority).optional(),
  dueDate: z.string().datetime().optional().nullable(),
});

export async function getTasks(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as TaskStatus | undefined;
    const search = req.query.search as string | undefined;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (status && Object.values(TaskStatus).includes(status)) {
      where.status = status;
    }

    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.task.count({ where }),
    ]);

    res.json({
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function createTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0].message });
      return;
    }

    const task = await prisma.task.create({
      data: {
        ...parsed.data,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        userId: req.user!.userId,
      },
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0].message });
      return;
    }

    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...parsed.data,
        dueDate: parsed.data.dueDate !== undefined
          ? parsed.data.dueDate
            ? new Date(parsed.data.dueDate)
            : null
          : undefined,
      },
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    await prisma.task.delete({ where: { id: req.params.id } });

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function toggleTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    const newStatus =
      existing.status === TaskStatus.COMPLETED
        ? TaskStatus.PENDING
        : TaskStatus.COMPLETED;

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: { status: newStatus },
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
}
