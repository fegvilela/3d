"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";

export type Resultado = { erro?: string; ok?: string };

export async function entrar(input: LoginInput): Promise<Resultado> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { erro: "Confira e-mail e senha." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.senha,
  });
  if (error) return { erro: "E-mail ou senha incorretos." };
  redirect("/");
}

export async function criarConta(input: LoginInput): Promise<Resultado> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { erro: "Confira e-mail e senha." };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.senha,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { erro: error.message };
  if (!data.session) return { ok: "Conta criada. Confirme pelo link que enviamos para o seu e-mail." };
  redirect("/");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
