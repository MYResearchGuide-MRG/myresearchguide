"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";

export default function KnowledgeError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <div className="!max-w-5xl !mx-auto !px-4 md:!px-8 !py-10 !space-y-4">
      <p role="alert">Could not load the knowledge base.</p>
      <button
        type="button"
        onClick={() => startTransition(() => {
          router.refresh();
          reset();
        })}
        className="!bg-white !text-black !rounded-xl !px-5 !py-2.5 !text-sm !font-bold hover:!bg-zinc-200"
      >
        Try again
      </button>
    </div>
  );
}
