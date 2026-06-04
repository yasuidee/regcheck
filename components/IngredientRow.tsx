'use client';

interface Props {
  index: number;
  name: string;
  amount: string;
  unit: string;
  onChangeName: (v: string) => void;
  onChangeAmount: (v: string) => void;
  onChangeUnit: (v: string) => void;
  onDelete: () => void;
}

const UNITS = ['', 'mg', 'g', 'mcg', '%', 'ppm', 'mL', 'IU'];

const inputCls =
  'w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy/25 focus:border-navy/40 transition-shadow placeholder-gray-400';

export default function IngredientRow({
  index,
  name,
  amount,
  unit,
  onChangeName,
  onChangeAmount,
  onChangeUnit,
  onDelete,
}: Props) {
  return (
    <tr className="hover:bg-gray-50/60 transition-colors group">
      <td className="py-2.5 px-3 text-xs text-gray-300 font-medium tabular-nums">{index + 1}</td>
      <td className="py-2 px-2">
        <input
          type="text"
          value={name}
          onChange={e => onChangeName(e.target.value)}
          placeholder="例: カフェイン / Caffeine"
          className={inputCls}
        />
      </td>
      <td className="py-2 px-2 w-28">
        <input
          type="number"
          value={amount}
          onChange={e => onChangeAmount(e.target.value)}
          placeholder="任意"
          min="0"
          step="any"
          className={inputCls}
        />
      </td>
      <td className="py-2 px-2 w-24">
        <select
          value={unit}
          onChange={e => onChangeUnit(e.target.value)}
          className={inputCls}
        >
          {UNITS.map(u => (
            <option key={u} value={u}>{u || '—'}</option>
          ))}
        </select>
      </td>
      <td className="py-2 px-2 w-10">
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all text-base leading-none"
          title="削除"
          aria-label="この成分を削除"
        >
          ×
        </button>
      </td>
    </tr>
  );
}
