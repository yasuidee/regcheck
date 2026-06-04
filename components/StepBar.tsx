'use client';

interface Step {
  num: number;
  label: string;
}

const STEPS: Step[] = [
  { num: 1, label: '成分入力' },
  { num: 2, label: '対象国選択' },
  { num: 3, label: '診断結果' },
];

export default function StepBar({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-0 mb-7 print:hidden">
      {STEPS.map((step, i) => {
        const done = step.num < current;
        const active = step.num === current;
        return (
          <div key={step.num} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={[
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors',
                  done   ? 'bg-navy text-white' :
                  active ? 'bg-coral text-white ring-4 ring-coral/20' :
                           'bg-gray-200 text-gray-500',
                ].join(' ')}
              >
                {done ? '✓' : step.num}
              </div>
              <span
                className={[
                  'text-xs font-medium whitespace-nowrap',
                  active ? 'text-navy' : done ? 'text-gray-500' : 'text-gray-400',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={['flex-1 h-0.5 mx-3', done ? 'bg-navy' : 'bg-gray-200'].join(' ')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
