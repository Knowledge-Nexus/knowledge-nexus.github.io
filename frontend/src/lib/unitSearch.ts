// Pesquisa dentro de uma cadeira (página da cadeira): filtra a lista que já está carregada,
// sem ir ao índice de pesquisa. Cada palavra procurada tem de começar uma palavra do texto
// ("3" encontra "Ficha 3", não "2023"), com a normalização de sempre (acentos, maiúsculas e as
// duas grafias: "correcção" e "correção").

import { normalize } from "./normalize";

export type TextMatcher = (...texts: (string | null | undefined)[]) => boolean;

/** Uma função que diz se um conjunto de textos corresponde à pesquisa (null sem pesquisa). */
export function textMatcher(query: string): TextMatcher | null {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return null;
  return (...texts) => {
    const haystack = ` ${normalize(texts.filter(Boolean).join(" "))}`;
    return words.every((word) => haystack.includes(` ${word}`));
  };
}

/**
 * Os documentos que a pesquisa encontra. Um conjunto mostra-se inteiro quando um dos ficheiros
 * corresponde (o principal com os outros por baixo, como sem pesquisa).
 */
export function searchDocuments<T extends { id: string; bundle_id: string | null }>(
  docs: T[],
  matches: (doc: T) => boolean,
): T[] {
  const found = new Set<string>();
  const bundles = new Set<string>();
  for (const doc of docs) {
    if (!matches(doc)) continue;
    found.add(doc.id);
    if (doc.bundle_id) bundles.add(doc.bundle_id);
  }
  return docs.filter((d) => found.has(d.id) || (d.bundle_id !== null && bundles.has(d.bundle_id)));
}
