import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showToast } from "@/lib/toast";
import { useAuth } from "@/services/auth";

/** Troca de senha e saída da conta (Supabase Auth). */
export const PasswordForm = () => {
  const { changePassword, signOut } = useAuth();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    if (senha.length < 6) return showToast.error("A senha precisa ter pelo menos 6 caracteres.");
    if (senha !== confirmacao) return showToast.error("As senhas não conferem.");
    setSalvando(true);
    try {
      await changePassword(senha);
      setSenha("");
      setConfirmacao("");
      showToast.success("Senha alterada.");
    } catch (err) {
      showToast.error("Não foi possível alterar a senha.", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Card tone="white" padding="lg">
      <Card.Header>
        <Card.Title as="h2">Segurança</Card.Title>
      </Card.Header>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold uppercase tracking-caps text-fg-subtle">Nova senha</Label>
          <Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold uppercase tracking-caps text-fg-subtle">Repita a senha</Label>
          <Input
            type="password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            autoComplete="new-password"
          />
        </div>
      </div>
      <Card.Footer className="justify-between">
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            await signOut();
            window.location.assign("/");
          }}
        >
          Sair da conta
        </Button>
        <Button variant="primary" size="sm" onClick={salvar} disabled={!senha || salvando}>
          {salvando ? "Salvando…" : "Alterar senha"}
        </Button>
      </Card.Footer>
    </Card>
  );
};
