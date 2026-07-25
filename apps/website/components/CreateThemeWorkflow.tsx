import { AccountCreateWizard } from "./AccountCreateWizard";

export function CreateThemeWorkflow({
  className = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24",
  id = "create-with-codex",
  returnTo = "/create",
  startingName,
  startingDirection,
  startingBrief,
  startingRequestId,
}: {
  className?: string;
  id?: string;
  returnTo?: string;
  startingName?: string;
  startingDirection?: string;
  startingBrief?: string;
  startingRequestId?: string;
}) {
  return <section className={className} id={id}><AccountCreateWizard returnTo={returnTo} startingName={startingName} startingBrief={startingBrief} startingDirection={startingDirection} startingRequestId={startingRequestId} /></section>;
}
