import { notFound } from "next/navigation";

/** Catch-all so unknown locale paths trigger `[locale]/not-found.tsx` with a real 404. */
export default function LocaleCatchAll() {
  notFound();
}
