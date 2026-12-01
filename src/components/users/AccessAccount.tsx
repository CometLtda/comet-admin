import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink, Loader2, LogIn } from "lucide-react";
import { apiService, UserAccessTokenResponse } from "@/services/api";
import { CONFIG } from "@/config/constants";
import toast from "react-hot-toast";

interface AccessAccountProps {
  userPublicId: string;
  name: string;
  email: string;
}

// The token goes in the URL fragment, which browsers never send to the server (so it stays out of access logs).
const buildLoginUrl = (token: string) => `${CONFIG.APP_URL}/admin-login#${token}`;

// Mounted only while the dialog is open, so closing it discards the token.
const AccessAccountContent = ({ userPublicId, name, email, onClose }: AccessAccountProps & { onClose: () => void }) => {
  const [access, setAccess] = useState<UserAccessTokenResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!access) return;
    const timeout = window.setTimeout(() => {
      setAccess(null);
      toast.error("O acesso expirou. Gere um novo.");
    }, access.expiresInSeconds * 1000);
    return () => window.clearTimeout(timeout);
  }, [access]);

  const requestAccess = async () => {
    setLoading(true);
    try {
      const result = await apiService.createUserAccessToken(userPublicId);
      if (result.token) setAccess(result);
      else toast.error("A API não retornou o token de acesso");
    } catch {
      // The API service already shows the error toast.
    } finally {
      setLoading(false);
    }
  };

  if (access) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Acesso liberado</DialogTitle>
          <DialogDescription>
            Entre na conta de {access.name} ({access.email}). O acesso vale por {Math.round(access.expiresInSeconds / 60)} minutos.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button asChild>
            {/* Closing is deferred so the link is still in the page when the browser follows it. */}
            <a href={buildLoginUrl(access.token)} target="_blank" rel="noopener noreferrer" onClick={() => window.setTimeout(onClose, 0)}>
              <ExternalLink className="mr-2 h-4 w-4" />Entrar na conta do usuário
            </a>
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Acessar conta do usuário</DialogTitle>
        <DialogDescription>
          Você será redirecionado para o site da Comet, em uma nova guia, e autenticado como {name} ({email}).
        </DialogDescription>
      </DialogHeader>
      <p className="text-sm text-muted-foreground">
        Tudo o que for feito lá será em nome deste usuário. Se houver outra conta da Comet logada neste navegador, ela será substituída.
      </p>
      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onClose}>Cancelar</Button>
        <Button disabled={loading} onClick={requestAccess}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Gerando acesso..." : "Continuar"}
        </Button>
      </DialogFooter>
    </>
  );
};

export const AccessAccount = (props: AccessAccountProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><LogIn className="mr-2 h-4 w-4" />Acessar conta</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open && <AccessAccountContent {...props} onClose={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
};
