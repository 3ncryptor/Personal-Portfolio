"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RetracingSvg, RETRY_ELEMENTS } from "@/components/RetracingSvg";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-center px-6 text-center"
      style={{ background: "#04060c" }}
    >
      <span
        className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest"
        style={{ color: "#e84d2b" }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ background: "#e84d2b" }}
        />
        Error
      </span>

      <h1
        className="mb-5 select-none font-serif font-bold leading-tight tracking-tight text-white"
        style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)" }}
      >
        Something went wrong.
      </h1>

      <p className="mx-auto mb-10 max-w-md text-[15px] font-light leading-relaxed text-white/55">
        That wasn&apos;t supposed to happen. Try again, or head back home.
      </p>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="inline-flex items-center gap-0 rounded-full bg-white transition-transform duration-300 hover:scale-105 active:scale-[0.97]"
          style={{
            paddingLeft: "5px",
            paddingRight: "22px",
            paddingTop: "5px",
            paddingBottom: "5px",
          }}
        >
          <span
            className="mr-3 flex shrink-0 items-center justify-center rounded-full"
            style={{ background: "#e84d2b", width: "38px", height: "38px" }}
          >
            <RetracingSvg
              elements={RETRY_ELEMENTS}
              viewBox="0 0 14 14"
              width={14}
              height={14}
              stroke="white"
              strokeWidth={1.8}
              trigger="hover"
            />
          </span>
          <span className="text-sm font-semibold text-black">Try again</span>
        </button>

        <Link
          href="/"
          className="text-sm text-white/60 transition-colors hover:text-white"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
