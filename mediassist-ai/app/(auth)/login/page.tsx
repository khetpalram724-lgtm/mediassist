"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { btnPrimary, inputCls } from "@/lib/ui";

export default function LoginPage() {
  const router = useRouter();
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see your consultations and health history.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/dashboard");
        }}
      >
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input id="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            <Link href="#" className="text-sm font-medium text-pine hover:underline">Forgot password?</Link>
          </div>
          <input id="password" type="password" required autoComplete="current-password" className={inputCls} />
        </div>
        <button type="submit" className={`${btnPrimary} w-full`}>Sign in</button>
      </form>
      <p className="mt-6 text-sm text-ink-soft">
        New to MediAssist AI? <Link href="/signup" className="font-semibold text-pine hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
