import { type ReactNode, ViewTransition } from "react";

// How a whole page leaves and arrives. Previous and Next project slide; every other change
// of page crossfades. Named parts inside (a project's name and icon) morph on their own.
const swap = { forward: "nav-forward", back: "nav-back", default: "page-fade" };

export function PageSwap({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={swap} exit={swap} default="none">
      {children}
    </ViewTransition>
  );
}

// The name and icon a work card shares with its project page.
export function Shared({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
