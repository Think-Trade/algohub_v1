import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

type CheckoutPageProps = {
  searchParams: Promise<{
    bot?: string;
    error?: string;
  }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { bot, error } = await searchParams;

  let errorMessage = "An unknown error occurred during checkout.";
  if (error === "payment_failed") {
    errorMessage = "We were unable to initiate your payment. Please try again later or contact support.";
  } else if (error === "missing") {
    errorMessage = "Required information is missing. Please make sure you are logged in and try again.";
  }

  const backLink = bot ? `/bots/${bot}` : "/bots";

  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d] px-4 py-10 sm:px-8 lg:px-16 flex flex-col items-center justify-center">
      <div className="w-full max-w-md border-2 border-black bg-white shadow-[10px_10px_0_#000] p-8 text-center">
        <div className="mx-auto mb-6 grid size-16 place-items-center border-2 border-black bg-[#ff90e8]">
          <AlertCircle className="size-8 text-black" aria-hidden="true" />
        </div>
        
        <h1 className="mb-4 text-3xl font-black uppercase tracking-tight">Checkout Error</h1>
        
        <div className="mb-8 border-2 border-black bg-[#f7f0e6] p-4 text-left">
          <p className="font-semibold text-black/70">
            {errorMessage}
          </p>
        </div>

        <Link
          href={backLink}
          className="inline-flex w-full items-center justify-center gap-2 border-2 border-black bg-[#ffc900] px-6 py-4 text-lg font-black text-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          Go Back
        </Link>
      </div>
    </main>
  );
}
