import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { IconGlobe, IconShield } from "../../components/icons";
import { Button, buttonClass, Card, ErrorBox, PageHeader } from "../../components/ui";
import { clearCache } from "../../data/cache";
import { useApp } from "../../data/context";
import { PreviewDataSource } from "../../data/preview";
import { GitHubDataSource } from "../../data/source";
import { academicYears, formatWhen, useLabels } from "../../lib/labels";
import { isAccountPreview } from "../../lib/preview";
import { managesAccounts } from "../../lib/ranks";
import { AccountCard, AccountsManager } from "./AccountsManager";

export function SettingsPage() {
  const { t } = useTranslation();
  const { source, login, meta, notifyCommit, logout, can } = useApp();
  const labels = useLabels(meta);
  const user = meta?.users().find((u) => u.login === login);
  const enrolled = new Set((user?.enrollments.units ?? []).map((u) => u.unit));
  const [selection, setSelection] = useState<Set<string>>(enrolled);
  const [year, setYear] = useState(academicYears()[1] ?? "");
  const [tutor, setTutor] = useState(user?.preferences.tutor_mode ?? true);
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const publicCount = (meta?.documents({ owner: login }) ?? []).filter(
    (d) => d.visibility === "public",
  ).length;
  const expiration = source instanceof GitHubDataSource ? source.client.tokenExpiration : null;
  const account = source instanceof GitHubDataSource ? source.account : undefined;
  // O dono (com o token dele do GitHub): nem código de acesso nem conta.
  const owner = source instanceof GitHubDataSource && source.isOwner;
  // Na pré-visualização («Ver como») não há conta nem código: mostra-se o que esse nível veria.
  const previewRole = source instanceof PreviewDataSource ? source.previewRole : null;
  const asAccount = Boolean(account) || (previewRole !== null && isAccountPreview(previewRole));

  async function save() {
    setError(null);
    try {
      await source.patchUser((u) => {
        const enrollments = (u.enrollments as Record<string, unknown> | undefined) ?? {};
        const previous =
          (enrollments.units as { unit: string; academic_year?: string }[] | undefined) ?? [];
        const kept = previous.filter((e) => selection.has(e.unit));
        const added = [...selection]
          .filter((key) => !previous.some((e) => e.unit === key))
          .map((unit) => ({ unit, academic_year: year }));
        u.enrollments = { ...enrollments, units: [...kept, ...added] };
        u.preferences = {
          ...((u.preferences as Record<string, unknown>) ?? {}),
          tutor_mode: tutor,
        };
      });
      notifyCommit();
      setSaved(true);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("settings.title")} />
      <Card title={t("settings.repository")}>
        <p className="text-sm">
          {source.repo.owner}/{source.repo.name} ({source.repo.branch}) · {t("settings.user")}:{" "}
          <strong>{account ? account.user.name : login}</strong>
        </p>
        {expiration && (
          <p className="text-xs text-muted">
            {t("settings.token_expires", { when: formatWhen(expiration) })}
          </p>
        )}
        <div className="mt-3 flex gap-2">
          <Button variant="secondary" onClick={() => void clearCache()}>
            {t("settings.clear_cache")}
          </Button>
          <Button variant="danger" onClick={logout}>
            {t("nav.logout")}
          </Button>
        </div>
      </Card>
      {account && <AccountCard account={account} />}
      {/* As contas, os códigos de acesso e a partilha do dono estão na Administração. */}
      {owner && (
        <Card title={t("admin.title")}>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="max-w-xl text-ink-soft">{t("admin.moved")}</p>
            <Link to="/admin" className={buttonClass("secondary")}>
              <IconShield size={16} /> {t("admin.open")}
            </Link>
          </div>
        </Card>
      )}
      {!owner && account && managesAccounts(account.user.access) && (
        <AccountsManager token={account.token} manager />
      )}
      {previewRole === "manager" && (
        <Card title={t("accounts.admin.title")}>
          <p className="text-sm text-ink-soft">{t("preview.manager_accounts")}</p>
        </Card>
      )}
      {/* «Só ver e descarregar» e contas: nada do que se segue é para eles (são escolhas do
          dono: partilha e inscrições). */}
      {!asAccount && !owner && can.visibility && (
        <Card title={t("settings.sharing")}>
          <div className="space-y-2 text-sm">
            <p className="text-ink-soft">{t("settings.sharing_intro")}</p>
            <p>{t("settings.sharing_count", { count: publicCount })}</p>
            <a className="inline-flex items-center gap-1.5 text-pen underline" href="#/publico">
              <IconGlobe size={15} /> {t("settings.sharing_public_page")}
            </a>
            <p className="text-xs text-muted">{t("settings.sharing_setup")}</p>
          </div>
        </Card>
      )}
      {!asAccount && can.configure && (
        <Card title={t("settings.enrollments")}>
          <div className="space-y-3 text-sm">
            <ul className="grid gap-1 sm:grid-cols-2">
              {labels.units.map((u) => (
                <li key={u.key}>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selection.has(u.key)}
                      onChange={(e) => {
                        const next = new Set(selection);
                        if (e.target.checked) next.add(u.key);
                        else next.delete(u.key);
                        setSelection(next);
                      }}
                    />
                    {labels.unit(u.key)}
                  </label>
                </li>
              ))}
            </ul>
            <label>
              {t("setup.academic_year")}{" "}
              <select
                className="rounded border border-line-strong px-2 py-1"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                {academicYears().map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={tutor} onChange={(e) => setTutor(e.target.checked)} />
              {t("settings.tutor_mode")}
            </label>
            {error ? <ErrorBox error={error} /> : null}
            {saved && <p className="text-sage">✓ {t("common.pending_sync")}</p>}
            <Button onClick={() => void save()}>{t("common.save")}</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
