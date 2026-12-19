import { filterQuestions, loadContent } from "@/features/unwrapped/data/content";

export default async function Home() {
  const { campaign, bank } = await loadContent();
  const sources = new Map<string, { status: string; approved: boolean }>();
  for (const item of [...campaign.expressions, ...campaign.themes, ...campaign.events, ...campaign.otherMilestones]) sources.set(item.id, item);
  sources.set("annualTheme", campaign.annualTheme);
  sources.set("mission", campaign.mission);
  sources.set("vision", campaign.vision);
  const publicQuestions = filterQuestions(bank.questions, sources, "public");

  return (
    <main>
      <section className="preview" aria-labelledby="preview-title">
        <p className="eyebrow">Internal foundation preview</p>
        <h1 id="preview-title">{campaign.workingTitle}</h1>
        <p className="lede">The content pipeline and domain rules are ready for the interactive journey.</p>
        <dl className="status-grid">
          <div><dt>Content version</dt><dd>{campaign.contentVersion}</dd></div>
          <div><dt>Public questions</dt><dd>{publicQuestions.length}</dd></div>
          <div><dt>Draft questions</dt><dd>{bank.questions.length}</dd></div>
        </dl>
        <aside className="notice" aria-label="Editorial status">
          <strong>Not for public release</strong>
          <span>Nothing is scored publicly until confirmed content receives editorial approval.</span>
        </aside>
      </section>
    </main>
  );
}
