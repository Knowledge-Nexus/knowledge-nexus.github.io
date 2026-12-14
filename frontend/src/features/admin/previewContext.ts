// Liga a pré-visualização («Ver como») ao resto da interface: o `Shell` (App.tsx) guarda o
// nível escolhido e troca a fonte de dados; a faixa e a Administração usam isto. Fora da
// sessão do dono (contas, códigos, página pública) não há contexto e nada disto aparece.

import { createContext, useContext } from "react";
import type { PreviewRole } from "../../lib/preview";

export interface PreviewState {
  role: PreviewRole | null;
  start: (role: PreviewRole) => void;
  stop: () => void;
}

export const PreviewContext = createContext<PreviewState | null>(null);

export const usePreview = () => useContext(PreviewContext);
