import { useId } from "react";
import type { RoleId } from "@/lib/shiproom/types";

export type AvatarState = "idle" | "loading" | "ready" | "error";

const ROLE_STYLE: Record<RoleId, { suit: string; cap: string; tie: string }> = {
  ceo: { suit: "#243140", cap: "#1b2530", tie: "#8f3d32" },
  cto: { suit: "#2c6e63", cap: "#22554d", tie: "#243140" },
  cfo: { suit: "#1f6b45", cap: "#175236", tie: "#243140" },
  security: { suit: "#8f3d32", cap: "#6f2f26", tie: "#243140" },
  legal: { suit: "#8a5a12", cap: "#6d470e", tie: "#243140" },
};

function mouth(state: AvatarState): React.ReactNode {
  if (state === "ready") {
    return <path d="M50 72 Q60 82 70 72" fill="none" stroke="#1c1c1a" strokeWidth="2.6" strokeLinecap="round" />;
  }
  if (state === "error") {
    return <path d="M51 76 Q60 68 69 76" fill="none" stroke="#1c1c1a" strokeWidth="2.6" strokeLinecap="round" />;
  }
  if (state === "loading") {
    return <ellipse cx="60" cy="74" rx="3.4" ry="4.2" fill="#1c1c1a" />;
  }
  return <path d="M52 74 H68" stroke="#1c1c1a" strokeWidth="2.4" strokeLinecap="round" />;
}

function brows(state: AvatarState): React.ReactNode {
  if (state === "error") {
    return (
      <g stroke="#1c1c1a" strokeWidth="2.4" strokeLinecap="round">
        <path d="M42 42 L52 45" />
        <path d="M78 42 L68 45" />
      </g>
    );
  }
  if (state === "loading") {
    return (
      <g stroke="#1c1c1a" strokeWidth="2.4" strokeLinecap="round">
        <path d="M42 44 H52" />
        <path d="M68 44 H78" />
      </g>
    );
  }
  return (
    <g stroke="#1c1c1a" strokeWidth="2.4" strokeLinecap="round">
      <path d="M42 41 H52" />
      <path d="M68 41 H78" />
    </g>
  );
}

export function OfficerAvatar({ role, state, size = 72 }: { role: RoleId; state: AvatarState; size?: number }) {
  const gradientId = useId();
  const style = ROLE_STYLE[role];
  const working = state === "loading";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${role} officer, ${state}`}
      className="officer-avatar"
    >
      <defs>
        <radialGradient id={`${gradientId}-head`} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fdf3e7" />
          <stop offset="70%" stopColor="#f0d9bf" />
          <stop offset="100%" stopColor="#d9bb9a" />
        </radialGradient>
        <linearGradient id={`${gradientId}-suit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={style.suit} />
          <stop offset="100%" stopColor={style.cap} />
        </linearGradient>
      </defs>

      <ellipse cx="60" cy="112" rx="30" ry="6" fill="#1c1c1a" opacity="0.14" />

      <g className={working ? "off-working" : undefined}>
        <rect x="20" y="84" width="80" height="30" rx="14" fill={`url(#${gradientId}-suit)`} />
        <path d="M52 86 L60 96 L68 86 Z" fill="#fafaf8" />
        <path d="M57 90 H63 L61.5 100 H58.5 Z" fill={style.tie} />

        <circle cx="31" cy="58" r="5" fill="#e8cbaa" />
        <circle cx="89" cy="58" r="5" fill="#e8cbaa" />
        <ellipse cx="60" cy="56" rx="30" ry="32" fill={`url(#${gradientId}-head)`} />

        <path d="M30 48 Q34 22 60 22 Q86 22 90 48 Q76 38 60 38 Q44 38 30 48 Z" fill={style.cap} />
        <rect x="28" y="44" width="64" height="6" rx="3" fill={style.cap} />

        {brows(state)}
        <g className={working ? "off-pupils" : "off-eye"}>
          <circle cx="49" cy="54" r="3.2" fill="#1c1c1a" />
          <circle cx="71" cy="54" r="3.2" fill="#1c1c1a" />
        </g>
        <g className="off-eye">
          <ellipse cx="49" cy="54" rx="7" ry="8" fill="none" stroke="#1c1c1a" strokeWidth="1.6" opacity="0.35" />
          <ellipse cx="71" cy="54" rx="7" ry="8" fill="none" stroke="#1c1c1a" strokeWidth="1.6" opacity="0.35" />
        </g>

        {mouth(state)}
      </g>

      {working ? (
        <g className="off-dots" fill="#243140">
          <circle cx="46" cy="12" r="3.4" style={{ animationDelay: "0ms" }} />
          <circle cx="60" cy="8" r="3.4" style={{ animationDelay: "180ms" }} />
          <circle cx="74" cy="12" r="3.4" style={{ animationDelay: "360ms" }} />
        </g>
      ) : null}
    </svg>
  );
}
