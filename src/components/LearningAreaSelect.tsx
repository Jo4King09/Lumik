export type LearningArea = { code: string; name: string };

export function LearningAreaSelect({ areas, defaultValue = "" }: { areas: LearningArea[]; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-night-700">Asignatura (opcional)</span>
      <select
        name="area_code"
        defaultValue={defaultValue}
        className="w-full rounded-2xl bg-paper px-4 py-3.5 text-base shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
      >
        <option value="">Otra o sin asignatura</option>
        {areas.map((area) => (
          <option key={area.code} value={area.code}>
            {area.name}
          </option>
        ))}
      </select>
    </label>
  );
}
