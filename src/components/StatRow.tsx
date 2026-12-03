// A row of headline numbers in a case study: an ink rule on top, the figure in
// plum accent, then what it counts. Every case study's stats use this, so they all
// look the same. Two to a row on phones; one row of up to four from 640px.

export interface Stat {
  value: string;
  label: string;
}

const columns: Record<number, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
};

export function StatRow({ stats, className = '' }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={`grid grid-cols-2 gap-x-6 gap-y-4 py-2 ${columns[Math.min(stats.length, 4)]} ${className}`}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse justify-end border-t-2 border-foreground pt-3">
          <dt className="mt-1 text-xs leading-5 text-muted-foreground">{stat.label}</dt>
          <dd className="text-2xl font-semibold leading-none text-primary-strong">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
