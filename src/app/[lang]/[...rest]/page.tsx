import { notFound } from "next/navigation";

/** Any address that no other page serves gets the not-found page in its own language. */
export default function UnknownPage() {
    notFound();
}
