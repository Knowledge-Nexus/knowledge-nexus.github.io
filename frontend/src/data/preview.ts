// A fonte de dados da pré-visualização («Ver como», só o dono): lê como a do dono, mas com as
// capacidades do nível escolhido, e nenhum pedido que grava chega ao GitHub. O cliente desta
// fonte responde ele próprio 403 a tudo o que não seja GET/HEAD (commits, blobs, ficheiros),
// com uma mensagem que diz porquê; o resto da interface trata-o como qualquer recusa.

import i18n from "../i18n";
import { type PreviewRole, previewCapabilities } from "../lib/preview";
import type { Capabilities } from "../lib/ranks";
import { type FetchLike, GitHubClient } from "./github/client";
import { GitHubDataSource } from "./source";

/** Só leituras: o que gravaria recebe logo um 403, sem sair do browser. */
export const readOnlyFetch: FetchLike = (input, init) => {
  const method = (init?.method ?? "GET").toUpperCase();
  if (method === "GET" || method === "HEAD") return fetch(input, init);
  return Promise.resolve(
    new Response(JSON.stringify({ message: i18n.t("preview.blocked") }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    }),
  );
};

export class PreviewDataSource extends GitHubDataSource {
  readonly previewCan: Capabilities;

  constructor(
    owner: GitHubDataSource,
    readonly previewRole: PreviewRole,
  ) {
    super(new GitHubClient(owner.client.token, readOnlyFetch), owner.repo, owner.login, owner.info);
    this.previewCan = previewCapabilities(previewRole);
  }

  override get capabilities(): Capabilities {
    return this.previewCan;
  }

  /** Na pré-visualização não se é o dono: as opções de administração desaparecem. */
  override get isOwner(): boolean {
    return false;
  }
}
