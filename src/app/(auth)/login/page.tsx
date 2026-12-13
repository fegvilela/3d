import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <p className="text-3xl">✨</p>
        <h1 className="text-2xl font-semibold">Magia em Bits</h1>
        <p className="text-sm text-muted-foreground">Pixel art com beads</p>
      </div>
      <Card className="p-6">
        <LoginForm />
      </Card>
    </main>
  );
}
