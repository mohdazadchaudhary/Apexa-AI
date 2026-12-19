import { ViewTransition } from "react";

export default function Template({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ViewTransition name="route-content">
      <div className="route-transition-content">{children}</div>
    </ViewTransition>
  );
}
