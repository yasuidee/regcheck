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

export default function IngredientTable({ ingredients, onChange }: Props) {
  const add = () => {
    onChange([...ingredients, { id: crypto.randomUUID(), name: '', amount: '', unit: '' }]);
  };

  const update = (index: number, field: keyof IngredientEntry, value: string) => {
    const updated = ingredients.map((item, i) => (i === index ? { ...item, [field]: value } : item));
    onChange(updated);
  };

  const remove = (index: number) => {
    onChange(ingredients.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="py-2 px-3 text-left text-gray-500 font-medium w-8">#</th>
              <th className="py-2 px-2 text-left text-gray-700 font-medium">成分名（日本語・英語）</th>
              <th className="py-2 px-2 text-left text-gray-700 font-medium w-28">配合量（任意）</th>
              <th className="py-2 px-2 text-left text-gray-700 font-medium w-24">単位</th>
              <th className="py-2 px-2 w-10" />
            </tr>
          </thead>
          <tbody>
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
                <td colSpan={5} className="py-8 text-center text-gray-400 text-sm">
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
        className="mt-3 flex items-center gap-1.5 text-sm text-navy font-medium hover:text-coral transition-colors"
      >
        <span className="text-lg leading-none">+</span>
        成分を追加
      </button>
    </div>
  );
}
