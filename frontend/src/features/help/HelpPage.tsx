import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
  IconBookOpen,
  IconBooks,
  IconCheckList,
  IconCode,
  IconDownload,
  IconInbox,
  IconSearch,
  IconSettings,
  IconStack,
} from "../../components/icons";
import { Card, PageHeader } from "../../components/ui";
import { useApp } from "../../data/context";
import { GitHubDataSource } from "../../data/source";
import { type GuideStep, guideFor, STEP_LINKS } from "../../lib/guide";
import { type AccessProfile, accessProfile } from "../../lib/profile";
import { usePreview } from "../admin/previewContext";

const STEP_ICONS: Record<GuideStep, ComponentType<{ size?: number }>> = {
  configure: IconSettings,
  deposit: IconInbox,
  review: IconCheckList,
  study: IconBooks,
  deposit_shared: IconInbox,
  review_shared: IconCheckList,
  send: IconInbox,
  unfiled: IconStack,
  library: IconBooks,
  search: IconSearch,
  read: IconBookOpen,
  download: IconDownload,
  practice: IconCode,
};

/** O perfil de quem está a ver (o dono, cada nível, os códigos de acesso, o visitante). */
export function useAccessProfile(): AccessProfile {
  const { source, can, visitor } = useApp();
  const owner = source instanceof GitHubDataSource && source.isOwner;
  return accessProfile(can, { visitor, owner });
}

/** Os passos do perfil, em cartões numerados. */
function Steps(props: { steps: GuideStep[] }) {
  const { t } = useTranslation();
  const { to } = useApp();
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {props.steps.map((id, index) => {
        const Icon = STEP_ICONS[id];
        const link = STEP_LINKS[id];
        return (
          <li key={id} className="flex flex-col gap-2 rounded-2xl border border-line bg-sheet p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-gold-light">
              <Icon size={18} />
            </span>
            <p className="font-serif text-base font-semibold text-ink">
              {index + 1}. {t(`guide.step.${id}.title`)}
            </p>
            <p className="text-sm text-ink-soft">{t(`guide.step.${id}.text`)}</p>
            {link && (
              <Link to={to(link)} className="mt-auto text-sm font-medium text-pen hover:underline">
                {t(`guide.step.${id}.cta`)} →
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function HelpPage() {
  const { t } = useTranslation();
  const { source, can } = useApp();
  const preview = usePreview();
  const profile = useAccessProfile();
  const account = source instanceof GitHubDataSource ? source.account : undefined;
  const manager = account?.user.access === "manager" || preview?.role === "manager";
  const { steps, faq } = guideFor(profile, { visibility: can.visibility, manager });
  return (
    <div className="space-y-8">
      <PageHeader title={t("guide.title")} subtitle={t(`guide.subtitle.${profile}`)} />
      <Steps steps={steps} />
      <Card title={t("guide.faq_title")}>
        <div className="divide-y divide-line">
          {faq.map((id) => (
            <details key={id} className="group py-3">
              <summary className="cursor-pointer list-none font-medium text-ink marker:hidden">
                <span className="mr-2 inline-block text-gold transition group-open:rotate-90">
                  ›
                </span>
                {t(`guide.faq.${id}.q`)}
              </summary>
              <p className="mt-2 pl-5 text-sm text-ink-soft">{t(`guide.faq.${id}.a`)}</p>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
}
