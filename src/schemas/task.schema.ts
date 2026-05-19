import { z } from "zod";

export const UpdateTaskStatusSchema = z.object({
  tarefaId: z.string().uuid("ID de tarefa inválido."),
  status:   z.enum(["pendente", "concluida", "cancelada"]),
});

export const TaskBehaviorSchema = z.object({
  routineId:  z.string().min(1),
  taskIndex:  z.number().int().min(0),
  taskTitle:  z.string().optional(),
  taskTime:   z.string().optional(),
  completed:  z.boolean(),
});
