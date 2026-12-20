"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { btnPrimary, inputCls } from "@/lib/ui";

export default function SignupPage() {
  const router = useRouter();
  return (
    <AuthShell title="Create your account" subtitle="Your details help the assistant ask better questions.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/dashboard");
        }}
      >
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Full name</label>
          <input id="name" required autoComplete="name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input id="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
          <p className="mt-1 text-xs text-ink-faint">At least 8 characters.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="age" className="mb-1.5 block text-sm font-medium">Age</label>
            <input id="age" type="number" min={0} max={120} required className={inputCls} />
          </div>
          <div>
            <label htmlFor="gender" className="mb-1.5 block text-sm font-medium">Gender</label>
            <select id="gender" required defaultValue="" className={inputCls}>
              <option value="" disabled>Select</option>
              <option>Female</option>
              <option>Male</option>
              <option>Non-binary</option>
              <option>Prefer not to say</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="location" className="mb-1.5 block text-sm font-medium">City or area</label>
          <input id="location" required className={inputCls} />
          <p className="mt-1 text-xs text-ink-faint">Used only to find care near you. It is never sent to the AI.</p>
        </div>
        <label className="flex gap-3 text-sm text-ink-soft">
          <input type="checkbox" required className="mt-1 h-4 w-4 accent-[#0E5A4A]" />
          <span>I understand MediAssist AI gives general health information, not a diagnosis or treatment.</span>
        </label>
        <button type="submit" className={`${btnPrimary} w-full`}>Create account</button>
      </form>
      <p className="mt-6 text-sm text-ink-soft">
        Already have an account? <Link href="/login" className="font-semibold text-pine hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
