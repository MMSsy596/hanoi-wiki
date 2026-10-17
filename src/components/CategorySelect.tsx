import { categories, categoryGroups } from "../data/taxonomy";

export function CategorySelect({
  value,
  onChange,
  group,
}: {
  value: string;
  onChange: (value: string) => void;
  group?: string;
}) {
  return (
    <label>
      Danh mục
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">Tất cả danh mục</option>
        {categoryGroups
          .filter((g) => !group || g.id === group)
          .map((g) => (
            <optgroup key={g.id} label={g.name}>
              {categories
                .filter((c) => c.group === g.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
    </label>
  );
}
