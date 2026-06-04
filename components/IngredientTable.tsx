'use client';

import IngredientRow from './IngredientRow';

export interface IngredientEntry {
  id: string;
  name: string;
  amount: string;
  unit: string;
}

interface Props {
  ingredients: IngredientEntry[];
  onChange: (items: IngredientEntry[]) => void;
}

const UNITS = ['mg', 'g', 'mcg', '%', 'ppm', 'mL', 'IU'];

export default function IngredientTable({ ingredients, onChange }: Props) {
  const add = () =>
    onChange([...ingredients, { id: crypto.randomUUID(), name: '', amount: '', unit: '' }]);

  const update = (index: number, field: keyof IngredientEntry, value: string) =>
    onChange(ingredients.map((item, i) => (i === index ? { ...item, [field]: value } : item)));

  const remove = (index: number) =>
    onChange(ingredients.filter((_, i) => i !== index));

  return (
    <div>
      <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="py-2.5 px-3 text-left text-xs font-semibold text-gray-400 w-8">#</th>
              <th className="py-2.5 px-3 text-left text-xs font-semibold text-gray-600">成分名</th>
              <th className="py-2.5 px-3 text-left text-xs font-semibold text-gray-600 w-28">配合量</th>
              <th className="py-2.5 px-3 text-left text-xs font-semibold text-gray-600 w-24">単位</th>
              <th className="py-2.5 px-2 w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ingredients.map((item, i) => (
              <IngredientRow
                key={item.id}
                index={i}
                name={item.name}
                amount={item.amount}
                unit={item.unit}
                onChangeName={v => update(i, 'name', v)}
                onChangeAmount={v => update(i, 'amount', v)}
                onChangeUnit={v => update(i, 'unit', v)}
                onDelete={() => remove(i)}
              />
            ))}
            {ingredients.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-400 text-sm">
                  成分を追加してください
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={add}
        className="mt-3 inline-flex items-center gap-1.5 text-sm text-navy font-medium hover:text-coral transition-colors group"
      >
        <span className="w-5 h-5 rounded-full bg-navy/10 group-hover:bg-coral/10 flex items-center justify-center text-base leading-none transition-colors">+</span>
        成分を追加
      </button>
    </div>
  );
}
