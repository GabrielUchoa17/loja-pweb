import FormAuth from "@/components/FormAuth";

/** /cadastro — reaproveita o mesmo FormAuth do login, mudando só a prop `modo`. */
export default function CadastroPage() {
  return <FormAuth modo="cadastro" />;
}
