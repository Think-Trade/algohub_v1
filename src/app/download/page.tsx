import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";

type DownloadPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function DownloadPage({ searchParams }: DownloadPageProps) {
  const params = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center bg-[#ff90e8] px-4 py-10 text-black">
      <section className="w-full max-w-xl border-2 border-black bg-[#f7f0e6] p-6 shadow-[10px_10px_0_#000] sm:p-8">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 font-black hover:underline">
          <ArrowLeft className="size-5" aria-hidden="true" />
          Back to product
        </Link>
        <div className="mb-6 border-b-2 border-black pb-5">
          <p className="text-sm font-black uppercase">Download access</p>
          <h1 className="mt-2 text-4xl font-black leading-none">Enter buyer token</h1>
        </div>
        {params.error ? (
          <div className="mb-5 border-2 border-black bg-[#ffc900] p-4 font-bold">
            {params.error === "missing" ? "Add a download token first." : "That token is invalid or expired."}
          </div>
        ) : null}
        <form action="/api/download" method="get" className="space-y-5">
          <label className="block">
            <span className="mb-2 flex items-center gap-2 font-black">
              <KeyRound className="size-5" aria-hidden="true" />
              Download token
            </span>
            <input
              name="token"
              required
              placeholder="Paste token"
              className="w-full border-2 border-black bg-white px-4 py-3 font-mono font-bold outline-none focus:bg-[#fff7cf]"
            />
          </label>
          <button
            type="submit"
            className="w-full border-2 border-black bg-[#23a094] px-5 py-4 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
          >
            Generate private download
          </button>
        </form>
      </section>
    </main>
  );
}
