import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("E-mail inválido"),
  senha: z.string().min(6, "A senha precisa de pelo menos 6 caracteres"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const lojaSchema = z.object({
  nome: z.string().trim().min(2, "Dê um nome para a loja").max(80),
  exemplo: z.boolean(),
});
export type LojaInput = z.infer<typeof lojaSchema>;

export const membroSchema = z.object({
  email: z.email("E-mail inválido"),
});
export type MembroInput = z.infer<typeof membroSchema>;
