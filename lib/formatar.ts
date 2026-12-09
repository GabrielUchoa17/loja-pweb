/** Formata um número como moeda brasileira. Ex.: 199.9 -> "R$ 199,90" */
export function formatarPreco(valor: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}
