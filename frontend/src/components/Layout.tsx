import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router";
import { useApp } from "../data/context";
import { PreviewDataSource } from "../data/preview";
import { guestName, setFlash } from "../data/session";
import { GitHubDataSource } from "../data/source";
import { PreviewBanner } from "../features/admin/PreviewBanner";
import { Notifications } from "../features/status/Notifications";
import { PipelineStatus } from "../features/status/PipelineStatus";
import { formatWhen } from "../lib/labels";
import { writes } from "../lib/ranks";
import { useRemovals } from "../lib/removal";
import { Brand } from "./Brand";
import {
  IconBooks,
  IconCheckList,
  IconEye,
  IconGlobe,
  IconHelp,
  IconHome,
  IconInbox,
  IconSearch,
  IconSettings,
  IconShield,
  IconStack,
} from "./icons";

function NavItem(props: {
  to: string;
  icon: ReactNode;
  label: string;
  hint?: string;
  badge?: number;
  end?: boolean;
  dark?: boolean;
  /** A Administração (só o dono): outra cor, para não se confundir com o resto. */
  admin?: boolean;
}) {
  const dark = props.dark ?? true;
  return (
    <NavLink
      to={props.to}
      end={props.end}
      title={props.hint}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
          props.admin
            ? isActive
              ? "border border-clay bg-clay text-white shadow-sm"
              : "border border-clay/60 bg-clay/15 text-clay-light hover:bg-clay/30 hover:text-white"
            : dark
              ? isActive
                ? "bg-white/10 text-gold-light shadow-[inset_3px_0_0_var(--color-gold)]"
                : "text-white/75 hover:bg-white/5 hover:text-white"
              : isActive
                ? "bg-sheet text-pen shadow-sm ring-1 ring-line"
                : "text-ink-soft hover:bg-sheet/70 hover:text-ink"
        }`
      }
    >
      <span className="shrink-0">{props.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block">{props.label}</span>
        {props.hint && dark && (
          <span
            aria-hidden="true"
            className="hidden truncate text-[0.7rem] font-normal text-white/45 group-hover:text-white/60 lg:block"
          >
            {props.hint}
          </span>
        )}
      </span>
      {props.badge ? (
        <span className="rounded-full bg-gold px-2 text-xs font-semibold text-navy">
          {props.badge}
        </span>
      ) : null}
    </NavLink>
  );
}

/** Moldura da página pública (visitantes): só biblioteca e pesquisa. */
function PublicLayout(props: { children: ReactNode }) {
  const { t } = useTranslation();
  const { to, meta, login } = useApp();
  const unfiled = meta?.unfiled(login).length ?? 0;
  const items = (
    <>
      <NavItem to={to("")} end icon={<IconHome />} label={t("nav.home")} />
      <NavItem to={to("/biblioteca")} icon={<IconBooks />} label={t("nav.library")} />
      {unfiled > 0 && (
        <NavItem
          to={to("/por-arrumar")}
          icon={<IconStack />}
          label={t("nav.unfiled")}
          badge={unfiled}
        />
      )}
      <NavItem to={to("/pesquisa")} icon={<IconSearch />} label={t("nav.search")} />
      <NavItem to={to("/ajuda")} icon={<IconHelp />} label={t("nav.help")} />
    </>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="leather sticky top-0 hidden h-screen border-r border-gold/40 lg:flex lg:flex-col lg:gap-6 lg:px-4 lg:py-6">
        <div className="px-2">
          <Brand dark />
        </div>
        <nav className="flex flex-col gap-1" aria-label="principal">
          {items}
        </nav>
        <div className="mt-auto rounded-xl border border-gold/30 bg-white/5 px-3 py-2.5 text-xs text-white/70">
          <p className="flex items-center gap-1.5 font-medium text-gold-light">
            <IconGlobe size={14} /> {t("public.badge")}
          </p>
          <a
            className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-gold px-3 py-1.5 text-sm font-semibold text-navy hover:bg-gold-light"
            href="#/"
            title={t("public.enter")}
          >
            {t("public.enter_short")}
          </a>
        </div>
      </aside>
      <header className="leather sticky top-0 z-10 border-b border-gold/40 lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Brand size={30} dark />
          <a href="#/" className="rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy">
            {t("public.enter_short")}
          </a>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="principal (móvel)">
          {items}
        </nav>
      </header>
      <Main>{props.children}</Main>
    </div>
  );
}

export function Layout(props: { children: ReactNode }) {
  const { t } = useTranslation();
  const { meta, login, source, can, visitor } = useApp();
  const removals = useRemovals();
  const account = source instanceof GitHubDataSource ? source.account : undefined;
  // Na pré-visualização a fonte não é a do dono: a Administração desaparece, como para os outros.
  const owner = source instanceof GitHubDataSource && source.isOwner;
  if (visitor) return <PublicLayout>{props.children}</PublicLayout>;
  // Os que acabaste de remover já não contam, mesmo antes de o índice ser actualizado.
  const justRemoved = [...removals.hidden].filter((id) => {
    const doc = meta?.document(id);
    return doc?.needs_review && doc.owner === login && doc.kind !== "archive" && !doc.duplicate_of;
  }).length;
  const review = Math.max(0, (meta?.counts(login).review ?? 0) - justRemoved);
  // Quem não arruma não tem «A rever»: vê o que falta arrumar à parte, só para ler.
  const unfiled = can.organize ? 0 : (meta?.unfiled(login).length ?? 0);
  const items = (dark: boolean) => (
    <>
      <NavItem
        dark={dark}
        to="/inicio"
        icon={<IconHome />}
        label={t("nav.home")}
        hint={t("nav.home_hint")}
      />
      {can.upload && (
        <NavItem
          dark={dark}
          to="/depositar"
          icon={<IconInbox />}
          label={t("nav.upload")}
          hint={t("nav.upload_hint")}
        />
      )}
      <NavItem
        dark={dark}
        to="/biblioteca"
        icon={<IconBooks />}
        label={t("nav.library")}
        hint={t(owner ? "nav.library_hint" : "nav.library_hint_shared")}
      />
      {unfiled > 0 && (
        <NavItem
          dark={dark}
          to="/por-arrumar"
          icon={<IconStack />}
          label={t("nav.unfiled")}
          hint={t("nav.unfiled_hint")}
          badge={unfiled}
        />
      )}
      {can.organize && (
        <NavItem
          dark={dark}
          to="/rever"
          icon={<IconCheckList />}
          label={t("nav.review")}
          hint={t("nav.review_hint")}
          badge={review}
        />
      )}
      <NavItem
        dark={dark}
        to="/pesquisa"
        icon={<IconSearch />}
        label={t("nav.search")}
        hint={t("nav.search_hint")}
      />
    </>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="leather sticky top-0 hidden h-screen border-r border-gold/40 lg:flex lg:flex-col lg:gap-6 lg:px-4 lg:py-6">
        <div className="px-2">
          <Brand dark />
        </div>
        <nav className="flex flex-col gap-1" aria-label="principal">
          {items(true)}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          {owner && <NavItem admin to="/admin" icon={<IconShield />} label={t("nav.admin")} />}
          <NavItem to="/ajuda" icon={<IconHelp />} label={t("nav.help")} />
          <NavItem to="/definicoes" icon={<IconSettings />} label={t("nav.settings")} />
          <div className="rounded-xl border border-gold/30 bg-white/5 px-3 py-2.5 text-white/80 [&_p]:text-white/80">
            {writes(can) ? (
              <div className="flex items-center justify-between gap-2">
                <PipelineStatus />
                <Notifications />
              </div>
            ) : (
              <p className="flex items-center gap-1.5 text-xs font-medium !text-gold-light">
                <IconEye size={14} />{" "}
                {account
                  ? t(`accounts.roles.${account.user.access}`)
                  : source instanceof PreviewDataSource
                    ? t(`preview.roles.${source.previewRole}`)
                    : t("nav.view_only")}
              </p>
            )}
            <p
              className="mt-1 truncate text-xs !text-white/50"
              title={`${source.repo.owner}/${source.repo.name}`}
            >
              {account ? account.user.name : login} · {source.repo.name}
            </p>
          </div>
        </div>
      </aside>
      <header className="leather sticky top-0 z-10 border-b border-gold/40 lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 [&_p]:text-white/80">
          <Brand size={30} dark />
          {writes(can) && (
            <div className="flex items-center gap-2">
              <PipelineStatus compact />
              <Notifications />
            </div>
          )}
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="principal (móvel)">
          {items(true)}
          {owner && <NavItem admin to="/admin" icon={<IconShield />} label={t("nav.admin")} />}
          <NavItem to="/ajuda" icon={<IconHelp />} label={t("nav.help")} />
          <NavItem to="/definicoes" icon={<IconSettings />} label={t("nav.settings")} />
        </nav>
      </header>
      <Main>
        <PreviewBanner />
        <GuestBanner />
        <AccountWatcher />
        {props.children}
      </Main>
    </div>
  );
}

/** Quem entrou com um código de acesso temporário vê de quem é o acesso e até quando. De
 * 2 em 2 minutos confirma-se no registo dos acessos que o dono não o suspendeu nem terminou. */
function GuestBanner() {
  const { t } = useTranslation();
  const { source, logout } = useApp();
  const guest = source instanceof GitHubDataSource ? source.guest : undefined;
  const access = useQuery({
    queryKey: ["guest-access", guest?.token_sha256],
    enabled: Boolean(guest) && source instanceof GitHubDataSource,
    queryFn: () => (source as GitHubDataSource).guestAccess(),
    refetchInterval: 120_000,
  });
  const state = access.data?.state;
  useEffect(() => {
    if (state && state !== "active") {
      setFlash(`access_${state === "token_expired" ? "ended" : state}`);
      logout();
    }
  }, [state, logout]);
  if (!guest) return null;
  const until =
    access.data?.entry?.until ||
    (source instanceof GitHubDataSource && source.client.tokenExpiration) ||
    guest.until;
  return (
    <p
      role="status"
      className="mb-6 rounded-xl border border-gold/50 bg-marker-soft px-4 py-2 text-sm text-ink"
    >
      {t(guest.scope === "read" ? "invite.banner_read" : "invite.banner", {
        name: access.data?.entry?.name ?? guestName(guest),
      })}
      {until ? ` ${t("invite.until", { when: formatWhen(until) })}` : ""}.
    </p>
  );
}

/** Quem entrou com conta: de 2 em 2 minutos confirma que o dono não lhe tirou o acesso (o
 * Worker já recusa os pedidos; isto só leva a pessoa de volta à entrada, com a razão). */
function AccountWatcher() {
  const { source, logout } = useApp();
  const account = source instanceof GitHubDataSource ? source.account : undefined;
  const access = useQuery({
    queryKey: ["account-access", account?.user.id],
    enabled: Boolean(account),
    queryFn: () => (source as GitHubDataSource).accountAccess(),
    refetchInterval: 120_000,
  });
  const now = access.data?.access;
  const before = account?.user.access;
  useEffect(() => {
    if (!now || !before) return;
    if (now === "none") {
      setFlash("account_paused");
      logout();
    } else if (now !== before) {
      // Mudou de papel (ex.: de leitor para editor): entra outra vez com o novo.
      window.location.reload();
    }
  }, [now, before, logout]);
  return null;
}

/** Área principal. A biblioteca usa a largura toda (estantes e cartões enchem o ecrã);
 * as outras páginas ficam numa coluna mais estreita, melhor para ler. */
function Main(props: { children: ReactNode }) {
  const { pathname } = useLocation();
  const wide = pathname.startsWith("/biblioteca") || pathname.startsWith("/publico");
  return (
    <main
      className={`mx-auto w-full px-4 py-8 sm:px-8 ${wide ? "max-w-[120rem] 2xl:px-12" : "max-w-6xl"}`}
    >
      {props.children}
    </main>
  );
}
