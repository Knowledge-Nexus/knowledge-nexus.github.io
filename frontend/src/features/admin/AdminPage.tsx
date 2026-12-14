// Administração: tudo o que só o dono faz, num sítio só e com a cor dela (barro), para não se
// confundir com o resto. Secções (`?sec=`): visão geral, pessoas e acessos (contas e códigos),
// material público, repositório e processamento, e «Ver como» (pré-visualizar o site como o vê
// cada nível de conta ou código de acesso, sem gravar nada).

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  IconBooks,
  IconCheckList,
  IconEye,
  IconGlobe,
  IconHome,
  IconSettings,
  IconShield,
  IconUser,
} from "../../components/icons";
import { Button, buttonClass, Card } from "../../components/ui";
import { clearCache } from "../../data/cache";
import { useApp } from "../../data/context";
import { GitHubDataSource } from "../../data/source";
import { formatWhen, useLabels } from "../../lib/labels";
import { PREVIEW_ROLES, type PreviewRole } from "../../lib/preview";
import { AccessManager } from "../setup/AccessManager";
import { AccountsManager } from "../setup/AccountsManager";
import { InviteCard } from "../setup/InviteCard";
import { NotificationList } from "../status/Notifications";
import { PipelineStatus } from "../status/PipelineStatus";
import { usePreview } from "./previewContext";

const SECTIONS = ["geral", "pessoas", "partilha", "repositorio", "ver-como"] as const;
type Section = (typeof SECTIONS)[number];

const ICONS: Record<Section, ReactNode> = {
  geral: <IconHome size={18} />,
  pessoas: <IconUser size={18} />,
  partilha: <IconGlobe size={18} />,
  repositorio: <IconSettings size={18} />,
  "ver-como": <IconEye size={18} />,
};

export function AdminPage() {
  const { t } = useTranslation();
  const { source } = useApp();
  const [params, setParams] = useSearchParams();
  const asked = params.get("sec");
  const section: Section = SECTIONS.find((s) => s === asked) ?? "geral";
  if (!(source instanceof GitHubDataSource) || !source.isOwner) return null;
  const open = (next: Section) => setParams(next === "geral" ? {} : { sec: next });

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-2xl border border-clay/40 bg-sheet">
        <div className="h-1.5 bg-clay" />
        <div className="flex items-start gap-4 px-6 py-5">
          <span className="rounded-xl bg-clay-soft p-2.5 text-clay">
            <IconShield size={26} />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl tracking-wide text-ink">{t("admin.title")}</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-soft">{t("admin.subtitle")}</p>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div
          role="tablist"
          aria-label={t("admin.sections")}
          aria-orientation="vertical"
          className="flex gap-1 overflow-x-auto lg:sticky lg:top-4 lg:flex-col lg:overflow-visible"
        >
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={s === section}
              aria-controls="admin-section"
              onClick={() => open(s)}
              className={`flex shrink-0 items-start gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                s === section
                  ? "bg-clay-soft text-clay shadow-[inset_3px_0_0_var(--color-clay)]"
                  : "text-ink-soft hover:bg-sheet hover:text-ink"
              }`}
            >
              <span className="mt-0.5 shrink-0">{ICONS[s]}</span>
              <span className="min-w-0">
                <span className="block font-medium whitespace-nowrap">
                  {t(`admin.section.${s}`)}
                </span>
                <span className="hidden text-xs text-muted lg:block">
                  {t(`admin.section_hint.${s}`)}
                </span>
              </span>
            </button>
          ))}
        </div>
        <div id="admin-section" role="tabpanel" aria-label={t(`admin.section.${section}`)}>
          {section === "geral" && <Overview source={source} open={open} />}
          {section === "pessoas" && <People source={source} />}
          {section === "partilha" && <Sharing />}
          {section === "repositorio" && <Repository source={source} />}
          {section === "ver-como" && <ViewAs />}
        </div>
      </div>
    </div>
  );
}

function Stat(props: { label: string; value: number; to?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="block font-serif text-3xl font-semibold text-ink">{props.value}</span>
      <span className="text-sm text-ink-soft">{props.label}</span>
    </>
  );
  const className =
    "block rounded-2xl border border-line bg-sheet px-4 py-3 text-left transition hover:border-clay/50";
  if (props.to)
    return (
      <Link to={props.to} className={className}>
        {body}
      </Link>
    );
  return (
    <button type="button" onClick={props.onClick} className={className}>
      {body}
    </button>
  );
}

function Overview(props: { source: GitHubDataSource; open: (s: Section) => void }) {
  const { t } = useTranslation();
  const { meta, login, manifest } = useApp();
  const labels = useLabels(meta);
  const counts = meta?.counts(login) ?? { total: 0, review: 0, filed: 0 };
  const publicCount = (meta?.documents({ owner: login }) ?? []).filter(
    (d) => d.visibility === "public",
  ).length;
  const expiration = props.source.client.tokenExpiration;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label={t("admin.stats.documents")} value={counts.total} to="/biblioteca" />
        <Stat label={t("admin.stats.units")} value={labels.units.length} to="/biblioteca" />
        <Stat label={t("admin.stats.review")} value={counts.review} to="/rever" />
        <Stat
          label={t("admin.stats.public")}
          value={publicCount}
          onClick={() => props.open("partilha")}
        />
      </div>
      <Card title={t("admin.processing")}>
        <div className="space-y-3 text-sm">
          <PipelineStatus />
          {manifest && (
            <p className="text-xs text-muted">
              {t("admin.index_built", { when: formatWhen(manifest.built_at) })}
            </p>
          )}
          {expiration && (
            <p className="text-xs text-muted">
              {t("settings.token_expires", { when: formatWhen(expiration) })}
            </p>
          )}
        </div>
      </Card>
      <Card title={t("admin.shortcuts")}>
        <ul className="grid gap-2 sm:grid-cols-2">
          <Shortcut
            icon={<IconUser size={18} />}
            title={t("admin.section.pessoas")}
            hint={t("admin.section_hint.pessoas")}
            onClick={() => props.open("pessoas")}
          />
          <Shortcut
            icon={<IconEye size={18} />}
            title={t("admin.section.ver-como")}
            hint={t("admin.section_hint.ver-como")}
            onClick={() => props.open("ver-como")}
          />
          <Shortcut
            icon={<IconCheckList size={18} />}
            title={t("admin.setup")}
            hint={t("admin.setup_hint")}
            to="/configuracao"
          />
          <Shortcut
            icon={<IconBooks size={18} />}
            title={t("admin.public_page")}
            hint={t("admin.public_page_hint")}
            href="#/publico"
          />
        </ul>
      </Card>
    </div>
  );
}

function Shortcut(props: {
  icon: ReactNode;
  title: string;
  hint: string;
  to?: string;
  href?: string;
  onClick?: () => void;
}) {
  const className =
    "flex h-full w-full items-start gap-3 rounded-xl border border-line px-3 py-2.5 text-left text-sm transition hover:border-clay/50 hover:bg-paper/60";
  const body = (
    <>
      <span className="mt-0.5 text-clay">{props.icon}</span>
      <span>
        <span className="block font-medium text-ink">{props.title}</span>
        <span className="text-xs text-ink-soft">{props.hint}</span>
      </span>
    </>
  );
  return (
    <li>
      {props.to ? (
        <Link to={props.to} className={className}>
          {body}
        </Link>
      ) : props.href ? (
        <a href={props.href} target="_blank" rel="noreferrer" className={className}>
          {body}
        </a>
      ) : (
        <button type="button" onClick={props.onClick} className={className}>
          {body}
        </button>
      )}
    </li>
  );
}

function People(props: { source: GitHubDataSource }) {
  const { t } = useTranslation();
  const { source } = props;
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-sm text-ink-soft">{t("admin.people_intro")}</p>
      <AccountsManager token={source.client.token} />
      <InviteCard owner={source.repo.owner} name={source.repo.name} />
      <AccessManager source={source} />
    </div>
  );
}

function Sharing() {
  const { t } = useTranslation();
  const { meta, login } = useApp();
  const publicDocs = (meta?.documents({ owner: login }) ?? []).filter(
    (d) => d.visibility === "public",
  );
  const labels = useLabels(meta);
  const byUnit = new Map<string, number>();
  for (const doc of publicDocs) {
    const key = doc.unit ?? "";
    byUnit.set(key, (byUnit.get(key) ?? 0) + 1);
  }
  return (
    <div className="space-y-5">
      <Card title={t("settings.sharing")}>
        <div className="space-y-3 text-sm">
          <p className="text-ink-soft">{t("settings.sharing_intro")}</p>
          <p>{t("settings.sharing_count", { count: publicDocs.length })}</p>
          {byUnit.size > 0 && (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {[...byUnit.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([unit, count]) => (
                  <li key={unit} className="flex items-center justify-between gap-3 px-3 py-2">
                    {unit ? (
                      <Link
                        to={`/biblioteca?uc=${encodeURIComponent(unit)}`}
                        className="text-pen hover:underline"
                      >
                        {labels.unit(unit)}
                      </Link>
                    ) : (
                      <span>{t("library.no_unit")}</span>
                    )}
                    <span className="text-xs text-muted">{t("admin.public_docs", { count })}</span>
                  </li>
                ))}
            </ul>
          )}
          <a className={buttonClass("secondary")} href="#/publico" target="_blank" rel="noreferrer">
            <IconGlobe size={15} /> {t("settings.sharing_public_page")}
          </a>
          <p className="text-xs text-muted">{t("settings.sharing_setup")}</p>
        </div>
      </Card>
    </div>
  );
}

function Repository(props: { source: GitHubDataSource }) {
  const { t } = useTranslation();
  const { manifest } = useApp();
  const { repo, client } = props.source;
  return (
    <div className="space-y-5">
      <Card title={t("settings.repository")}>
        <div className="space-y-3 text-sm">
          <p>
            <a
              className="font-medium text-pen hover:underline"
              href={`https://github.com/${repo.owner}/${repo.name}`}
              target="_blank"
              rel="noreferrer"
            >
              {repo.owner}/{repo.name}
            </a>{" "}
            <span className="text-muted">({repo.branch})</span>
          </p>
          {client.tokenExpiration && (
            <p className="text-xs text-muted">
              {t("settings.token_expires", { when: formatWhen(client.tokenExpiration) })}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Link to="/configuracao" className={buttonClass("secondary")}>
              <IconCheckList size={16} /> {t("admin.setup")}
            </Link>
            <Button variant="secondary" onClick={() => void clearCache()}>
              {t("settings.clear_cache")}
            </Button>
          </div>
          <p className="text-xs text-muted">{t("admin.setup_hint")}</p>
        </div>
      </Card>
      <Card title={t("admin.processing")}>
        <div className="space-y-3 text-sm">
          <PipelineStatus />
          <p className="text-xs text-ink-soft">{t("admin.processing_hint")}</p>
        </div>
      </Card>
      <Card title={t("admin.notifications")}>
        <div className="text-sm">
          <NotificationList deposit={manifest?.deposit} />
        </div>
      </Card>
    </div>
  );
}

function ViewAs() {
  const { t } = useTranslation();
  const preview = usePreview();
  const navigate = useNavigate();
  const start = (role: PreviewRole) => {
    preview?.start(role);
    navigate("/inicio");
  };
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-sm text-ink-soft">{t("admin.view_as_intro")}</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {PREVIEW_ROLES.map((role) => (
          <li
            key={role}
            className="flex flex-col gap-3 rounded-2xl border border-line bg-sheet p-4"
          >
            <div className="flex-1">
              <p className="text-xs font-semibold tracking-wider text-clay uppercase">
                {t(role.startsWith("code_") ? "admin.kind_code" : "admin.kind_account")}
              </p>
              <h3 className="font-serif text-lg font-semibold text-ink">
                {t(`preview.roles.${role}`)}
              </h3>
              <p className="mt-1 text-sm text-ink-soft">{t(`preview.help.${role}`)}</p>
            </div>
            <div>
              <Button variant="secondary" onClick={() => start(role)}>
                <IconEye size={16} />{" "}
                {t("admin.view_as_button", { role: t(`preview.roles.${role}`) })}
              </Button>
            </div>
          </li>
        ))}
        <li className="flex flex-col gap-3 rounded-2xl border border-line bg-sheet p-4">
          <div className="flex-1">
            <p className="text-xs font-semibold tracking-wider text-clay uppercase">
              {t("admin.kind_public")}
            </p>
            <h3 className="font-serif text-lg font-semibold text-ink">{t("preview.visitor")}</h3>
            <p className="mt-1 text-sm text-ink-soft">{t("preview.visitor_help")}</p>
          </div>
          <div>
            <a
              href="#/publico"
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary")}
            >
              <IconGlobe size={16} /> {t("admin.public_page")}
            </a>
          </div>
        </li>
      </ul>
    </div>
  );
}
