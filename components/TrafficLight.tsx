'use client';

import clsx from 'clsx';

type Status = 'green' | 'red' | 'yellow';

const cfg: Record<Status, { label: string; dot: string; badge: string; icon: string }> = {
  green:  { label: '適合',    dot: 'bg-green-500',  badge: 'bg-green-50 text-green-800 border-green-200',  icon: '●' },
  red:    { label: '問題あり', dot: 'bg-red-500',    badge: 'bg-red-50 text-red-800 border-red-200',        icon: '●' },
  yellow: { label: '要確認',  dot: 'bg-yellow-400', badge: 'bg-yellow-50 text-yellow-800 border-yellow-200', icon: '●' },
};

export default function TrafficLight({
  status,
  large,
}: {
  status: Status;
  large?: boolean;
}) {
  const c = cfg[status];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold leading-none',
        large ? 'px-4 py-2 text-sm' : 'px-2.5 py-1 text-xs',
        c.badge,
      )}
    >
      <span className={clsx('rounded-full flex-shrink-0', large ? 'w-2.5 h-2.5' : 'w-1.5 h-1.5', c.dot)} />
      {c.label}
    </span>
  );
}
