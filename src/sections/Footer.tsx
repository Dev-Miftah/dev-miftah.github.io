import { profile } from "../data/profile";
import { scrollToId } from "../lib/scroll";

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="hair-top">
      <div className="shell flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[length:var(--step-xs)] text-dim">
          © {YEAR} {profile.name} · {profile.location}
        </p>

        <button
          type="button"
          onClick={() => scrollToId("top")}
          className="mono inline-flex w-fit items-center gap-2 text-dim transition-colors hover:text-amber-400"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
