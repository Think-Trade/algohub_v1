import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AuthForm } from "@/components/auth-form";

type RegisterPageProps = {
  searchParams: Promise<{ redirect?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const redirectTo = params.redirect?.trim() || undefined;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#f7f0e6,_#f6d8ef_42%,_#f7f0e6_78%)] px-4 py-8 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 font-black hover:underline">
          <ArrowLeft className="size-5" aria-hidden="true" />
          Back to storefront
        </Link>
        <AuthForm mode="register" redirectTo={redirectTo} />
      </div>
    </main>
  );
}
