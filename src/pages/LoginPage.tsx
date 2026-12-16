import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/ui/logo";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/services/auth";

type Modo = "entrar" | "criar" | "esqueci";

const TITULOS: Record<Modo, string> = {
  entrar: "Entrar no SmartFarm",
  criar: "Criar conta",
  esqueci: "Recuperar senha",
};

/** Tela de login: entrar, criar conta e recuperar senha (Supabase Auth). */
export const LoginPage = () => {
  const { isAuthenticated, isLoading, signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Para onde voltar depois de entrar (o ProtectedRoute manda a página de origem).
  const destino = (location.state as { from?: string } | null)?.from ?? ROUTES.DASHBOARD;

  const [modo, setModo] = useState<Modo>("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <LoadingIndicator message="Verificando sua conta" />
      </div>
    );
  }
  if (isAuthenticated) return <Navigate to={destino} replace />;

  const trocarModo = (novo: Modo) => {
    setModo(novo);
    setErro("");
    setAviso("");
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    setAviso("");
    setEnviando(true);
    try {
      if (modo === "entrar") {
        await signIn(email, senha);
        navigate(destino, { replace: true });
      } else if (modo === "criar") {
        const jaLogado = await signUp(email, senha, nome);
        if (jaLogado) navigate(ROUTES.DASHBOARD, { replace: true });
        else setAviso("Conta criada! Enviamos um e-mail de confirmação. Confirme e depois entre aqui.");
      } else {
        await resetPassword(email);
        setAviso("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.");
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Algo deu errado. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3eee5] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-white p-8 shadow-md">
        <Link to={ROUTES.LANDING} className="mb-6 flex items-center gap-2.5">
          <Logo size={28} variant="mark" />
          <span className="font-display text-lg font-bold text-fg">SmartFarm</span>
        </Link>

        <h1 className="mb-6 font-display text-xl font-bold text-fg">{TITULOS[modo]}</h1>

        <form onSubmit={enviar} className="flex flex-col gap-4">
          {modo === "criar" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required autoComplete="name" />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {modo !== "esqueci" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                minLength={6}
                autoComplete={modo === "criar" ? "new-password" : "current-password"}
              />
            </div>
          )}

          {erro && <p className="text-sm text-alert-fg">{erro}</p>}
          {aviso && <p className="text-sm text-leaf-700">{aviso}</p>}

          <Button type="submit" disabled={enviando} className="w-full">
            {enviando
              ? "Aguarde…"
              : modo === "entrar"
                ? "Entrar"
                : modo === "criar"
                  ? "Criar conta"
                  : "Enviar link"}
          </Button>
        </form>

        <div className="mt-6 flex flex-col gap-2 text-center text-sm text-fg-muted">
          {modo === "entrar" ? (
            <>
              <button type="button" className="hover:text-fg" onClick={() => trocarModo("esqueci")}>
                Esqueci minha senha
              </button>
              <button type="button" className="hover:text-fg" onClick={() => trocarModo("criar")}>
                Não tem conta? <span className="font-semibold text-leaf-700">Criar conta</span>
              </button>
            </>
          ) : (
            <button type="button" className="hover:text-fg" onClick={() => trocarModo("entrar")}>
              Voltar para o login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
