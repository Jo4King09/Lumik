import Link from "next/link";
import { formatDue, isOpen } from "@/lib/units";

type Activity = {
  id: string;
  title: string;
  due_at: string;
  published_at: string | null;
  activity_attempts: { count: number }[];
};

export function activityState(activity: { due_at: string; published_at: string | null }) {
  if (!activity.published_at) return "Borrador";
  return isOpen(activity.due_at) ? "Publicada" : "Terminada";
}

/** Actividades de una unidad o de un curso, vistas por el profesor. */
export function ActivityList({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return <p className="mb-6 rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">Aún no hay actividades.</p>;
  }
  return (
    <ul className="mb-6 space-y-3">
      {activities.map((activity) => {
        const count = activity.activity_attempts?.[0]?.count ?? 0;
        return (
          <li key={activity.id}>
            <Link
              href={`/actividades/${activity.id}`}
              className="block rounded-[22px] bg-paper px-6 py-5 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-20px_rgb(27_31_75/0.3)] transition hover:bg-night-100/40"
            >
              <span className="flex flex-wrap items-start justify-between gap-2">
                <span className="font-display text-xl font-extrabold">{activity.title}</span>
                <span className="rounded-full bg-night-100 px-3 py-1 text-sm font-semibold text-night-700">
                  {activityState(activity)}
                </span>
              </span>
              <span className="mt-1 block text-sm text-night-500">
                Plazo: {formatDue(activity.due_at)}
                {activity.published_at && ` · ${count} ${count === 1 ? "respuesta" : "respuestas"}`}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
