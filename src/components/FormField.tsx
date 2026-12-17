type FormFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
};

export function FormField({ label, name, ...input }: FormFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-night-700">{label}</span>
      <input
        name={name}
        className="w-full rounded-2xl bg-paper px-4 py-3.5 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none transition placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
        {...input}
      />
    </label>
  );
}
