// Consultas sobre meta.db. Os nomes de tabelas/colunas seguem
// backend/nexus/index/schema.py (SCHEMA_VERSION); o teste de contrato garante-o.

import type {
  CourseRow,
  CourseUnitRow,
  DocumentRow,
  InstitutionRow,
  NearDuplicate,
  ProposalRow,
  QuestionRow,
  UnitRow,
  UserRow,
  VocabKind,
  VocabTerm,
} from "../types";
import type { ReadonlyDb } from "./db";

export const SUPPORTED_SCHEMA_VERSION = 7;
/** O esquema 6 só não tem as partes do título (fichas numeradas, obras): enquanto o
 * repositório de dados não voltar a ser processado, as listas mostram o nome do ficheiro. */
export const MIN_SCHEMA_VERSION = 6;
/** Primeiro esquema com a tabela `questions`. */
const QUESTIONS_SCHEMA = 5;

const JSON_DOC_COLUMNS = [
  "review_reasons",
  "classification",
  "sources",
  "history",
  "manifest",
  "title_parts",
] as const;

function parse<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string") return (value as T) ?? fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function toDocument(row: Record<string, unknown>): DocumentRow {
  const out: Record<string, unknown> = { ...row };
  for (const column of JSON_DOC_COLUMNS) {
    out[column] = parse(
      row[column],
      column === "manifest" || column === "title_parts"
        ? null
        : column === "classification"
          ? {}
          : [],
    );
  }
  out.needs_review = Boolean(row.needs_review);
  out.visibility_inherited = Boolean(row.visibility_inherited);
  for (const column of ["bundle_id", "bundle_name", "bundle_method", "bundle_lead"]) {
    out[column] = row[column] ?? null;
  }
  return out as unknown as DocumentRow;
}

export interface DocumentFilter {
  owner?: string;
  unit?: string;
  course?: string;
  documentType?: string;
  academicYear?: string;
  filedOnly?: boolean;
  includeArchives?: boolean;
  /** Incluir as cópias (mesmo texto que outro documento), que por defeito não aparecem. */
  includeDuplicates?: boolean;
}

export class MetaIndex {
  constructor(readonly db: ReadonlyDb) {}

  meta(): Record<string, string> {
    const rows = this.db.all<{ key: string; value: string }>("SELECT key, value FROM meta");
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  schemaVersion(): number {
    return Number(this.meta().schema_version ?? 0);
  }

  /**
   * As perguntas destes enunciados (por conteúdo), pela ordem do exame. Por defeito, só as que
   * se mostram; com `withRejected`, também as rejeitadas (para quem verifica as poder repor).
   */
  questions(sha256s: string[], withRejected = false): QuestionRow[] {
    if (this.schemaVersion() < QUESTIONS_SCHEMA || sha256s.length === 0) return [];
    const marks = sha256s.map(() => "?").join(", ");
    const statuses = withRejected ? "'visible', 'rejected'" : "'visible'";
    return this.db
      .all<Record<string, unknown>>(
        `SELECT * FROM questions WHERE sha256 IN (${marks}) AND status IN (${statuses})
         ORDER BY sha256, ord`,
        sha256s,
      )
      .map((row) => ({ ...row, pages: parsePages(row.pages) }) as unknown as QuestionRow);
  }

  /**
   * Quantas perguntas de cada enunciado (sha256 → número): as que se mostram, as que ficaram
   * de fora (figuras, matemática) ou as que se mostram e ainda ninguém verificou.
   */
  questionCounts(kind: "visible" | "excluded" | "unreviewed" = "visible"): Map<string, number> {
    if (this.schemaVersion() < QUESTIONS_SCHEMA) return new Map();
    const where = {
      visible: "status = 'visible'",
      excluded: "status = 'excluded'",
      unreviewed: "status = 'visible' AND review_status IS NULL",
    }[kind];
    const rows = this.db.all<{ sha256: string; n: number }>(
      `SELECT sha256, count(*) AS n FROM questions WHERE ${where} GROUP BY sha256`,
    );
    return new Map(rows.map((r) => [r.sha256, r.n]));
  }

  institutions(): InstitutionRow[] {
    return this.db.all("SELECT * FROM institutions ORDER BY name");
  }

  courses(): CourseRow[] {
    return this.db.all("SELECT * FROM courses ORDER BY name");
  }

  units(): UnitRow[] {
    return this.db
      .all<Record<string, unknown>>("SELECT * FROM units ORDER BY name")
      .map((u) => ({ ...u, lecturers: parse<string[]>(u.lecturers, []) }) as UnitRow);
  }

  courseUnits(): CourseUnitRow[] {
    return this.db.all(
      "SELECT * FROM course_units ORDER BY course_key, curricular_year, semester, unit_key",
    );
  }

  vocab(kind: VocabKind): VocabTerm[] {
    return this.db
      .all<Record<string, unknown>>("SELECT * FROM vocab_terms WHERE kind = ? ORDER BY sort", [
        kind,
      ])
      .map(
        (t) =>
          ({
            ...t,
            labels: parse(t.labels, {}),
            is_assessment: Boolean(t.is_assessment),
            is_submission: Boolean(t.is_submission),
            is_syllabus: Boolean(t.is_syllabus),
            is_fallback: Boolean(t.is_fallback),
            color: typeof t.color === "string" ? t.color : null,
          }) as VocabTerm,
      );
  }

  users(): UserRow[] {
    return this.db.all<Record<string, unknown>>("SELECT * FROM users").map(
      (u) =>
        ({
          ...u,
          preferences: parse(u.preferences, {}),
          enrollments: parse(u.enrollments, {}),
          sharing: parse(u.sharing, {}),
        }) as UserRow,
    );
  }

  /** Documentos de um conjunto (o principal primeiro). */
  bundleMembers(bundleId: string): DocumentRow[] {
    return this.db
      .all<Record<string, unknown>>(
        `SELECT * FROM documents WHERE bundle_id = ? AND duplicate_of IS NULL AND status <> 'removed'
         ORDER BY (id = bundle_lead) DESC, id`,
        [bundleId],
      )
      .map(toDocument);
  }

  /** Cópias de um documento: outros ficheiros com exactamente o mesmo texto. */
  copiesOf(id: string, includeRemoved = false): DocumentRow[] {
    return this.db
      .all<Record<string, unknown>>(
        `SELECT * FROM documents WHERE duplicate_of = ? ${includeRemoved ? "" : "AND status <> 'removed'"} ORDER BY id`,
        [id],
      )
      .map(toDocument);
  }

  /** Os que o dono removeu (caixote do lixo), os mais recentes primeiro. */
  removed(owner?: string): DocumentRow[] {
    const sql = `SELECT * FROM documents WHERE status = 'removed' AND kind <> 'archive'
      AND duplicate_of IS NULL ${owner ? "AND owner = ?" : ""} ORDER BY created_at DESC, id DESC`;
    return this.db.all<Record<string, unknown>>(sql, owner ? [owner] : []).map(toDocument);
  }

  /** Escolhas por tipo dentro de uma cadeira ({"<cadeira>::<tipo>": visibilidade}). */
  typeVisibility(owner: string): Record<string, string> {
    return this.users().find((u) => u.login === owner)?.sharing.types ?? {};
  }

  /** Escolhas de visibilidade por cadeira feitas pelo dono ({chave: visibilidade}). */
  unitVisibility(owner: string): Record<string, string> {
    return this.users().find((u) => u.login === owner)?.sharing.units ?? {};
  }

  documents(filter: DocumentFilter = {}): DocumentRow[] {
    const where: string[] = [];
    const bind: Record<string, unknown> = {};
    const add = (sql: string, key: string, value: unknown) => {
      if (value === undefined || value === "") return;
      where.push(sql);
      bind[key] = value;
    };
    add("owner = :owner", ":owner", filter.owner);
    // A cadeira principal ou uma das outras onde o dono também o guardou (`also_units`).
    add(
      `(unit = :unit OR EXISTS (SELECT 1 FROM json_each(classification, '$.also_units.value')
        WHERE value = :unit))`,
      ":unit",
      filter.unit,
    );
    add("course = :course", ":course", filter.course);
    add("document_type = :type", ":type", filter.documentType);
    add("academic_year = :year", ":year", filter.academicYear);
    if (filter.filedOnly) where.push("status IN ('filed', 'enriched', 'reviewed')");
    else where.push("status <> 'removed'");
    if (!filter.includeArchives) where.push("kind <> 'archive'");
    if (!filter.includeDuplicates) where.push("duplicate_of IS NULL");
    const sql = `SELECT * FROM documents ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY academic_year DESC, display_name`;
    return this.db.all<Record<string, unknown>>(sql, bind).map(toDocument);
  }

  document(id: string): DocumentRow | undefined {
    const row = this.db.get<Record<string, unknown>>("SELECT * FROM documents WHERE id = ?", [id]);
    return row ? toDocument(row) : undefined;
  }

  children(id: string): DocumentRow[] {
    return this.db
      .all<Record<string, unknown>>(
        "SELECT * FROM documents WHERE parent = ? AND status <> 'removed' ORDER BY source_path",
        [id],
      )
      .map(toDocument);
  }

  reviewQueue(owner?: string): DocumentRow[] {
    const sql = `SELECT * FROM documents WHERE needs_review = 1 AND kind <> 'archive' AND duplicate_of IS NULL
      ${owner ? "AND owner = ?" : ""} ORDER BY created_at DESC, id DESC`;
    return this.db.all<Record<string, unknown>>(sql, owner ? [owner] : []).map(toDocument);
  }

  unfiled(owner?: string): DocumentRow[] {
    const sql = `SELECT * FROM documents WHERE status IN ('received', 'extracted', 'classified')
      AND kind <> 'archive' AND duplicate_of IS NULL ${owner ? "AND owner = ?" : ""} ORDER BY created_at DESC`;
    return this.db.all<Record<string, unknown>>(sql, owner ? [owner] : []).map(toDocument);
  }

  proposals(status: ProposalRow["status"] = "open"): ProposalRow[] {
    return this.db
      .all<Record<string, unknown>>("SELECT * FROM proposals WHERE status = ? ORDER BY id", [
        status,
      ])
      .map(
        (p) =>
          ({
            ...p,
            data: parse(p.data, {}),
            evidence: parse(p.evidence, []),
          }) as unknown as ProposalRow,
      );
  }

  nearDuplicates(id: string): NearDuplicate[] {
    return this.db.all(
      `SELECT CASE WHEN doc_a = :id THEN doc_b ELSE doc_a END AS other, distance, score
       FROM near_duplicates WHERE doc_a = :id OR doc_b = :id ORDER BY score DESC`,
      { ":id": id },
    );
  }

  /** O documento deste dono com exactamente este conteúdo (para avisar de cópias). */
  ownedSha(owner: string, sha256: string): DocumentRow | undefined {
    const row = this.db.get<Record<string, unknown>>(
      `SELECT * FROM documents WHERE sha256 = ? AND owner = ? AND status <> 'removed'
       ORDER BY duplicate_of IS NOT NULL, id LIMIT 1`,
      [sha256, owner],
    );
    return row ? toDocument(row) : undefined;
  }

  knownSha(sha256: string): boolean {
    return Boolean(this.db.get("SELECT 1 AS x FROM documents WHERE sha256 = ? LIMIT 1", [sha256]));
  }

  recent(owner: string, limit = 6): DocumentRow[] {
    return this.db
      .all<Record<string, unknown>>(
        `SELECT * FROM documents WHERE owner = ? AND kind <> 'archive' AND duplicate_of IS NULL
         AND status <> 'removed' ORDER BY created_at DESC, id DESC LIMIT ?`,
        [owner, limit],
      )
      .map(toDocument);
  }

  /** Nº de documentos arrumados por cadeira (e total, incluindo os por arrumar). */
  unitStats(owner: string): Map<string, { filed: number; total: number }> {
    // Um documento guardado também noutra cadeira (`also_units`) conta nas duas.
    const base = `owner = :owner AND kind <> 'archive' AND duplicate_of IS NULL
       AND status <> 'removed'`;
    const rows = this.db.all<{ unit: string; filed: number; total: number }>(
      `SELECT unit, sum(status IN ('filed', 'enriched', 'reviewed')) AS filed, count(*) AS total
       FROM (
         SELECT unit, status FROM documents WHERE ${base} AND unit IS NOT NULL
         UNION ALL
         SELECT j.value AS unit, status
         FROM documents, json_each(documents.classification, '$.also_units.value') AS j
         WHERE ${base} AND j.value IS NOT coalesce(documents.unit, '')
       ) GROUP BY unit`,
      { ":owner": owner },
    );
    return new Map(rows.map((r) => [r.unit, { filed: r.filed, total: r.total }]));
  }

  academicYears(): string[] {
    return this.db
      .all<{ academic_year: string }>(
        "SELECT DISTINCT academic_year FROM documents WHERE academic_year IS NOT NULL ORDER BY 1 DESC",
      )
      .map((r) => r.academic_year);
  }

  counts(owner?: string): { total: number; review: number; filed: number } {
    const row = this.db.get<{ total: number; review: number; filed: number }>(
      `SELECT count(*) AS total, sum(needs_review) AS review,
        sum(status IN ('filed', 'enriched', 'reviewed')) AS filed
       FROM documents WHERE kind <> 'archive' AND duplicate_of IS NULL AND status <> 'removed'
       ${owner ? "AND owner = ?" : ""}`,
      owner ? [owner] : [],
    );
    return { total: row?.total ?? 0, review: row?.review ?? 0, filed: row?.filed ?? 0 };
  }
}

function parsePages(value: unknown): number[] {
  if (Array.isArray(value)) return value as number[];
  try {
    const parsed = JSON.parse(String(value ?? "[]"));
    return Array.isArray(parsed) ? (parsed as number[]) : [];
  } catch {
    return [];
  }
}
