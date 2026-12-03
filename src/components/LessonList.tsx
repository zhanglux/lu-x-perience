// The numbered list of lessons at the end of a case study ("What I learned"):
// a plum accent rule on the left, a 01/02 counter, the lesson, then the evidence.
// Every case study that ends with lessons uses this, so they all look the same.

export interface Lesson {
  title: string;
  /** The evidence behind the lesson. Leave it out when the lesson says it all. */
  text?: string;
}

export function LessonList({ lessons, className = '' }: { lessons: Lesson[]; className?: string }) {
  return (
    <ol className={`grid gap-x-10 gap-y-8 sm:grid-cols-2 ${className}`}>
      {lessons.map((lesson, i) => (
        <li key={lesson.title} className="border-l-2 border-primary-strong pl-5">
          <p className="font-mono text-xs text-primary-strong">{String(i + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">{lesson.title}</h3>
          {lesson.text && <p className="mt-2 text-base leading-7 text-foreground/85">{lesson.text}</p>}
        </li>
      ))}
    </ol>
  );
}
