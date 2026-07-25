export const AUTO_PUBLISH_LICENSES = ["MIT", "Apache-2.0", "CC0-1.0", "CC-BY-4.0"] as const;

export type PublicationRepairContext = {
  code?: string;
  errors: string[];
  guidance: string[];
};

export type PublicationFailureDetails = PublicationRepairContext & {
  warnings: string[];
  coverage: unknown;
};

const MAX_DIAGNOSTICS = 12;
const MAX_DIAGNOSTIC_LENGTH = 500;

export function publicationValidationFailure(errors: string[], warnings: string[], coverage: unknown): PublicationFailureDetails {
  const normalizedErrors = normalizeLines(errors);
  return {
    code: "server_validation_failed",
    errors: normalizedErrors,
    guidance: repairGuidance("server_validation_failed", normalizedErrors),
    warnings: normalizeLines(warnings),
    coverage,
  };
}

export function publicationFailureDetails(error: { code: string; message: string } | null): PublicationFailureDetails {
  const code = error?.code ?? "internal_error";
  const message = error
    ? error.message
    : "The server encountered an internal error while completing publication. Retry once, then contact support if it happens again.";
  const errors = normalizeLines([message]);
  return {
    code,
    errors,
    guidance: repairGuidance(code, errors),
    warnings: [],
    coverage: {},
  };
}

export function publicationRepairContext(validationJson: string, draftManifestJson: string | null): PublicationRepairContext | null {
  const validation = parseRecord(validationJson);
  let code = typeof validation.code === "string" ? normalizeLine(validation.code) : undefined;
  const errors = normalizeLines(validation.errors);
  let guidance = normalizeLines(validation.guidance);

  if (!errors.length) {
    const manifest = parseRecord(draftManifestJson ?? "");
    const license = typeof manifest.license === "string" ? normalizeLine(manifest.license) : "";
    if (license && !isAutoPublishLicense(license)) {
      code = "unsupported_publication_license";
      errors.push(`License ${license} is not supported for automatic Registry publication.`);
    }
  }

  if (!errors.length) return null;
  if (!guidance.length) guidance = repairGuidance(code, errors);
  return { ...(code ? { code } : {}), errors, guidance };
}

export function isAutoPublishLicense(value: string): value is (typeof AUTO_PUBLISH_LICENSES)[number] {
  return (AUTO_PUBLISH_LICENSES as readonly string[]).includes(value);
}

function repairGuidance(code: string | undefined, errors: string[]) {
  const combined = `${code ?? ""} ${errors.join(" ")}`;
  const guidance = new Set<string>();

  if (/unsupported_publication_license|License .* not supported/i.test(combined)) {
    guidance.add(`Set manifest.license to exactly one supported identifier: ${AUTO_PUBLISH_LICENSES.join(", ")}.`);
    guidance.add("Move qualifiers, provenance, and asset-specific licensing notes to LICENSE-ASSETS.txt instead of appending them to manifest.license.");
  }
  if (/manifest\.author|social identity/i.test(combined)) {
    guidance.add("Set manifest.author exactly to the contributor name supplied in this Session Prompt; do not add collaborators or alternate spellings.");
  }
  if (/author-confirmed draft|draft digest|preview evidence|capture evidence|preview hash|final screenshot/i.test(combined)) {
    guidance.add("Regenerate the declared previews and evidence from the corrected final pack, then submit a new draft for author confirmation.");
  }
  if (/theme_id_reserved|theme_id_claimed|theme id .*owned|first-party theme/i.test(combined)) {
    guidance.add("Choose a new unique kebab-case manifest.id and update every mirrored theme identity before regenerating evidence and checksums.");
  }
  if (/theme_version_claimed|theme_version_published|immutable|version .*submitted/i.test(combined)) {
    guidance.add("Increase manifest.version using semantic versioning, then regenerate evidence and checksums for that exact version.");
  }
  if (/duplicate_release|already belongs to/i.test(combined)) {
    guidance.add("Do not resubmit an identical archive as a different release; make the intended versioned change and regenerate the release pack.");
  }
  if (/publish_rate_limited|Too many releases|Try again later/i.test(combined)) {
    guidance.add("Do not change valid theme files to bypass a rate limit. Wait for the stated window, then retry with a fresh publishing session.");
  }
  if (/internal_error|internal server error/i.test(combined)) {
    guidance.add("Do not make speculative theme changes. Retry once with a fresh session and report the repeated server error if it persists.");
  }
  if (!guidance.size) {
    guidance.add("Fix every named server diagnostic in the local theme pack without suppressing, bypassing, or weakening validation.");
  }
  return [...guidance];
}

function normalizeLines(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value
    .filter((item): item is string => typeof item === "string")
    .map(normalizeLine)
    .filter(Boolean))]
    .slice(0, MAX_DIAGNOSTICS);
}

function normalizeLine(value: string) {
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_DIAGNOSTIC_LENGTH);
}

function parseRecord(value: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}
