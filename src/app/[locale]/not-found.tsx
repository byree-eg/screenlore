import { IconFilm } from "@/components/icons";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-gold"><IconFilm className="h-12 w-12" /></p>
      <h1 className="mt-4 text-2xl font-semibold">Not found</h1>
      <p className="mt-2 text-sm text-mist">This page or title is not in the catalogue.</p>
      <Link href="/en" className="btn-primary mt-6 text-sm">
        Home
      </Link>
    </div>
  );
}
