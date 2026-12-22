type FileInputProps = { label: string; accept: string; hint: string; required?: boolean };

export function FileInput({ label, accept, hint, required }: FileInputProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-night-700">{label}</span>
      <input
        name="file"
        type="file"
        accept={accept}
        required={required}
        className="w-full rounded-2xl bg-paper p-2.5 text-sm text-night-700 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none transition file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-night-100 file:px-4 file:py-2 file:font-semibold file:text-night-900 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
      />
      <span className="mt-1.5 block text-sm text-night-500">{hint}</span>
    </label>
  );
}
