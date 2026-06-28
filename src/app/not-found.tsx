import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f0e6] px-4 text-black">
      <section className="max-w-lg border-2 border-black bg-white p-8 text-center shadow-[10px_10px_0_#000]">
        <p className="text-sm font-black uppercase">404</p>
        <h1 className="mt-2 text-4xl font-black">Page not found</h1>
        <Link
          href="/"
          className="mt-6 inline-flex border-2 border-black bg-[#ffc900] px-5 py-3 font-black shadow-[5px_5px_0_#000]"
        >
          Back home
        </Link>
      </section>
    </main>
  );
}
