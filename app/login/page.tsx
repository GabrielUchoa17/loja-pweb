import FormAuth from "@/components/FormAuth";

/**
 * /login — a página é Server Component; só o formulário (FormAuth) é Client
 * Component, porque é a única parte com estado e eventos.
 */
export default function LoginPage() {
  return <FormAuth modo="login" />;
}
