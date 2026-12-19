import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Apexa</h1>
      <p className="text-muted-foreground max-w-md text-center">
        AI resume analyzer. Review a resume against a role, get a transparent score and concrete
        improvements.
      </p>
      <div className="flex gap-2">
        <Link href="/analyze" className={buttonVariants()}>
          Analyze my resume
        </Link>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          Sign in
        </Link>
      </div>
    </main>
  );
}
