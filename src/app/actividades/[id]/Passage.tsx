export function Passage({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-[24px] bg-cream p-6 text-night-900 shadow-[0_0_0_1px_rgb(255_224_138/0.35),0_18px_50px_-20px_rgb(255_201_60/0.35)] md:p-8">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed whitespace-pre-line">{body}</p>
    </article>
  );
}
