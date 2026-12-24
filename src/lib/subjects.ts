export const SUBJECT_COLORS = {
  blue: { label: "Azul", bg: "bg-subject-blue", text: "text-subject-blue" },
  coral: { label: "Coral", bg: "bg-subject-coral", text: "text-subject-coral" },
  purple: { label: "Morado", bg: "bg-subject-purple", text: "text-subject-purple" },
  green: { label: "Verde", bg: "bg-subject-green", text: "text-subject-green" },
  pink: { label: "Rosado", bg: "bg-subject-pink", text: "text-subject-pink" },
  teal: { label: "Turquesa", bg: "bg-subject-teal", text: "text-subject-teal" },
  orange: { label: "Naranja", bg: "bg-subject-orange", text: "text-subject-orange" },
  lime: { label: "Lima", bg: "bg-subject-lime", text: "text-subject-lime" },
} as const;

export type SubjectColor = keyof typeof SUBJECT_COLORS;

export function isSubjectColor(value: string): value is SubjectColor {
  return value in SUBJECT_COLORS;
}

export const GRADES = [
  "1° básico", "2° básico", "3° básico", "4° básico", "5° básico", "6° básico",
  "7° básico", "8° básico", "1° medio", "2° medio", "3° medio", "4° medio",
] as const;

/** Lee un nivel (1 a 12) de un formulario. */
export function parseGrade(value: string): number | null {
  const grade = Number(value);
  return GRADES[grade - 1] ? grade : null;
}

/** Colores de una materia a partir de lo que viene de la base de datos. */
export function subjectColor(value?: string | null) {
  return SUBJECT_COLORS[value && isSubjectColor(value) ? value : "blue"];
}
