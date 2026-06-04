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
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-2 px-3 text-gray-400 text-sm w-8">{index + 1}</td>
      <td className="py-2 px-2">
        <input
          type="text"
          value={name}
          onChange={e => onChangeName(e.target.value)}
          placeholder="例: カフェイン / Caffeine"
          className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30"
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
          className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30"
        />
      </td>
      <td className="py-2 px-2 w-24">
        <select
          value={unit}
          onChange={e => onChangeUnit(e.target.value)}
          className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 bg-white"
        >
          {UNITS.map(u => (
            <option key={u} value={u}>{u || '—'}</option>
          ))}
        </select>
      </td>
      <td className="py-2 px-2 w-10">
        <button
          onClick={onDelete}
          className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none"
          title="削除"
        >
          ×
        </button>
      </td>
    </tr>
  );
}
