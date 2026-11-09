import type { Reflection } from "@/lib/reflection";
import { reflectionRows } from "@/lib/reflection-record";

export function ReflectionRecord({ reflection }: { reflection: Reflection }) {
  const rows = reflectionRows(reflection);
