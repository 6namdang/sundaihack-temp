import type { Reflection } from "@/lib/reflection";
import { reflectionRows } from "@/lib/reflection-record";

export function ReflectionRecord({ reflection }: { reflection: Reflection }) {
  const rows = reflectionRows(reflection);
  return <dl className="divide-y">{rows.map(([label, value]) => <div key={label} className="py-3"><dt className="font-medium">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{value}</dd></div>)}</dl>;
}
