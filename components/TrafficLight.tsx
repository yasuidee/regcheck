'use client';

import clsx from 'clsx';

type Status = 'green' | 'red' | 'yellow';

const labels: Record<Status, string> = {
  green: '適合',
  red: '問題あり',
  yellow: '要確認',
};

const colors: Record<Status, string> = {
  green: 'bg-green-100 text-green-800 border-green-300',
  red: 'bg-red-100 text-red-800 border-red-300',
  yellow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
};

const dots: Record<Status, string> = {
  green: 'bg-green-500',
  red: 'bg-red-500',
  yellow: 'bg-yellow-500',
};

export default function TrafficLight({ status, large }: { status: Status; large?: boolean }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        large ? 'px-4 py-2 text-base' : 'px-2.5 py-1 text-xs',
        colors[status],
      )}
    >
      <span className={clsx('rounded-full flex-shrink-0', large ? 'w-3 h-3' : 'w-2 h-2', dots[status])} />
      {labels[status]}
    </span>
  );
}
