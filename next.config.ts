import type { NextConfig } from "next";

/**
 * Configuração do Next.js.
 *
 * O template do Next 16 vem com `cacheComponents: true` (modelo novo de cache,
 * baseado na diretiva "use cache"). Este projeto usa o modelo CLÁSSICO, que é o
 * cobrado na disciplina: páginas estáticas (SSG) com generateStaticParams,
 * páginas dinâmicas com searchParams/cookies e atualização com revalidatePath.
 * Por isso `cacheComponents` fica desligado (basta não declarar a opção).
 */
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Faz o Turbopack processar o CSS com o Tailwind CSS v4.
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
