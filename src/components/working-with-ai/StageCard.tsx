// One card of the "How I work with AI" case study. Every card uses this, in the
// shape of the other case studies' chapter cards: the image or clip on one side,
// and on the other the heading, the problem and what I built, the headline
// evidence, one line on what I learned, and a link to the full story.

import { ArrowRight } from 'lucide-react';
import { Link } from '../aria';
import { Clip } from './Clip';
import { Placeholder } from './Placeholder';
import { BASE_PATH, STAGES, stageOf, type Media, type StageId, type StoryCard } from './content';

export const focusRing =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';

export const eyebrow = 'font-mono text-xs uppercase tracking-eyebrow';

/** The loop in miniature, with one stage lit: where this card sits in it. */
export function MiniRing({ stage, className = '' }: { stage: StageId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-7 shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--line-strong)" strokeWidth="0.75" />
      {STAGES.map((s, i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180;
        const on = s.id === stage;
        return (
          <circle
            key={s.id}
            cx={(12 + 8.5 * Math.cos(a)).toFixed(2)}
            cy={(12 + 8.5 * Math.sin(a)).toFixed(2)}
            r={on ? 3 : 1.6}
            fill={on ? 'var(--primary-strong)' : 'var(--muted-foreground)'}
          />
        );
      })}
    </svg>
  );
}

/** The widths of the resized copies made for each image (see `Media.width`). */
const COPY_WIDTHS = [640, 960, 1280];

/** The srcset for an image: its resized copies, then the original. */
function srcSetFor(src: string, width: number) {
  const base = src.replace(/\.[a-z]+$/, '');
  return [
    ...COPY_WIDTHS.filter((w) => w < width).map((w) => `${base}-${w}.png ${w}w`),
    `${src} ${width}w`,
  ].join(', ');
}

/** The card's image or clip, or a labelled slot for it until the asset exists. */
export function MediaSlot({
  media,
  siteBasePath,
  sizes,
  className = '',
}: {
  media: Media;
  siteBasePath: string;
  /** How wide the image is drawn, for picking a resized copy. */
  sizes?: string;
  className?: string;
}) {
  if (media.src && media.alt) {
    return media.kind === 'clip' ? (
      <Clip src={`${siteBasePath}${media.src}`} alt={media.alt} className={className} />
    ) : (
      <img
        src={`${siteBasePath}${media.src}`}
        srcSet={media.width && sizes ? srcSetFor(`${siteBasePath}${media.src}`, media.width) : undefined}
        sizes={media.width && sizes ? sizes : undefined}
        // Never stretch an image past its real width, which would blur it.
        style={media.width && media.fit !== 'contain' && !media.wide ? { maxWidth: media.width } : undefined}
        alt={media.alt}
        loading="lazy"
        className={`block size-full ${
          media.fit === 'contain' ? 'bg-surface object-contain p-4' : 'object-cover object-left-top'
        } ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`Placeholder for an image or clip: ${media.placeholder}. Alt text to be written.`}
      className={`flex flex-col items-center justify-center gap-3 border border-dashed border-primary-strong bg-surface p-5 text-center ${className}`}
    >
      <p className="text-xs leading-6">
        <Placeholder>{media.placeholder}</Placeholder>
      </p>
      <p className="text-xs leading-6">
        <span className="text-muted-foreground">Alt text: </span>
        <Placeholder />
      </p>
      <p className="font-mono text-2xs uppercase tracking-eyebrow text-muted-foreground">
        Redact before publishing
      </p>
    </div>
  );
}

/** A small comparison table: the first column labels the rows. */
export function ComparisonTable({
  table,
  className = '',
}: {
  table: NonNullable<StoryCard['table']>;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
              <table className="w-full border-collapse text-left text-xs">
                <caption className="sr-only">{table.caption}</caption>
                <thead>
                  <tr className="border-b-2 border-foreground">
                    {table.columns.map((column, i) =>
                      column ? (
                        <th
                          key={column}
                          scope="col"
                          className="py-2 pr-4 font-mono text-lg font-semibold text-primary-strong"
                        >
                          {column}
                        </th>
                      ) : (
                        <td key={i} />
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map(([label, ...cells]) => (
                    <tr key={label} className="border-b border-line-subtle align-top">
                      <th scope="row" className="py-2 pr-4 font-medium text-muted-foreground">
                        {label}
                      </th>
                      {cells.map((cell) => (
                        <td key={cell} className="py-2 pr-4 text-foreground">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
  );
}

/** How far along the work is: a solid badge for daily use, a dashed one for an experiment. */
export function StatusBadge({ card, className = '' }: { card: StoryCard; className?: string }) {
  const experiment = card.group === 'experiment';
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-2xs ${
        experiment
          ? 'border-dashed border-line-strong bg-background text-foreground'
          : 'border-primary-strong bg-primary-strong text-primary-foreground'
      } ${className}`}
    >
      {card.status}
    </span>
  );
}

// scroll-mt-14 keeps a card clear of the loop tracker's top bar when you jump to it.
export function StageCard({
  card,
  siteBasePath,
  flip = false,
}: {
  card: StoryCard;
  siteBasePath: string;
  /** Put the image on the right from md up. */
  flip?: boolean;
}) {
  const stage = stageOf(card.stage);
  const experiment = card.group === 'experiment';
  const wide = Boolean(card.media.wide && card.media.src);

  return (
    <article
      id={card.slug}
      aria-labelledby={`${card.slug}-h`}
      className={`flex scroll-mt-14 flex-col overflow-hidden 2xl:scroll-mt-6 rounded-card border bg-card ${
        experiment ? 'border-dashed border-line-strong' : 'border-line-subtle'
      } ${wide ? '' : flip ? 'md:flex-row-reverse' : 'md:flex-row'}`}
    >
      <figure className={`wwai-unfold flex flex-col gap-2 p-4 md:p-6 ${wide ? 'md:pb-0' : 'md:w-5/12'}`}>
        <MediaSlot
          media={card.media}
          siteBasePath={siteBasePath}
          // Side-column images are cropped to fill, so they're drawn a little wider than their box.
          sizes={wide ? '(min-width: 1152px) 1056px, 100vw' : '(min-width: 768px) 640px, 100vw'}
          className={
            wide
              ? 'h-auto w-full overflow-hidden rounded-control border border-line-subtle bg-surface'
              : 'aspect-[4/3] w-full overflow-hidden rounded-control md:aspect-auto md:min-h-64 md:flex-1'
          }
        />
        {card.media.src && card.media.caption && (
          <figcaption className="text-xs leading-5 text-muted-foreground">{card.media.caption}</figcaption>
        )}
      </figure>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <MiniRing stage={card.stage} />
          <p className={`${eyebrow} text-primary-strong`}>
            {stage.n} · {stage.label}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3
            id={`${card.slug}-h`}
            className="text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl"
          >
            {card.heading}
          </h3>
          <StatusBadge card={card} />
        </div>
        {card.subheading && (
          <p className="mt-1 font-mono text-xs text-muted-foreground">{card.subheading}</p>
        )}

        <div className="wwai-unfold flex flex-1 flex-col">
        <p className="mt-4 text-sm leading-6 text-foreground">
          {card.problem} {card.built}
        </p>

        <div className="mt-6">
          <p className={`${eyebrow} text-muted-foreground`}>Evidence</p>
          <ul className={`mt-3 grid gap-x-6 gap-y-4 ${card.evidence.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {card.evidence.map((item, i) => (
              <li
                key={item.value ?? item.placeholder}
                className={`border-t-2 border-foreground pt-3 font-semibold leading-snug text-primary-strong ${
                  i === 0 ? 'text-2xl sm:col-span-2' : 'text-sm'
                }`}
              >
                {item.prefix && <>{item.prefix} </>}
                {item.value ?? <Placeholder className="text-sm">{item.placeholder}</Placeholder>}
              </li>
            ))}
          </ul>
        </div>

        {/* A dark panel in either theme, like the lessons band that closes the other case studies. */}
        <div className="dark mt-6 rounded-control bg-muted p-5 text-foreground">
          <div className="border-l-2 border-primary-strong pl-5">
            <p className={`${eyebrow} text-primary-strong`}>What I learned</p>
            <p className="mt-1 text-base leading-7 text-foreground">
              {card.learned ?? <Placeholder>what I learned</Placeholder>}
            </p>
          </div>
        </div>

        <Link
          href={`${siteBasePath}${BASE_PATH}/${card.slug}`}
          aria-label={`Read the full story: ${card.heading}`}
          className={`group mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 data-hovered:decoration-foreground ${focusRing}`}
        >
          Read the full story
          <ArrowRight
            className="size-4 transition-transform group-data-hovered:translate-x-0.5"
            strokeWidth={2.25}
            aria-hidden="true"
          />
        </Link>
        </div>
      </div>
    </article>
  );
}
