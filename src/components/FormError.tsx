export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl bg-oops-500/12 px-4 py-3 text-sm font-medium text-oops-700">
      {message}
    </p>
  );
}
