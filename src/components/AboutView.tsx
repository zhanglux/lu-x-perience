import { aboutPoints } from './aboutContent';

export function AboutView() {
  return (
    <div className="space-y-6">
      <div className="space-y-4 text-sm text-foreground">
        <p>
          I&apos;m Lu, a Senior Product Designer in London. At Signal AI I design AI-powered
          search and the workflows that help organisations understand reputation risk, and I
          work with engineering on the design system.
        </p>
        <p>
          Before that I was a UX Designer at Springer Nature, working on peer review
          and manuscript workflows for academic publishing.
        </p>
      </div>

      <div className="pt-4 border-t border-border space-y-3">
        <div className="text-sm font-semibold text-foreground">How I work:</div>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          {aboutPoints.map((item) => (
            <div key={item.title} className="space-y-1">
              <div className="flex gap-2 text-foreground">
                <span className="text-primary-strong" aria-hidden="true">
                  ▸
                </span>
                {item.title}
              </div>
              <div className="text-foreground pl-5">{item.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border text-sm text-muted-foreground">
        MSc Multimedia &amp; Virtual Environments, University of Sussex
      </div>
    </div>
  );
}
