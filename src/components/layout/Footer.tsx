import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-lg font-bold text-brand-700 dark:text-brand-400">
              TaxWise AI
            </h3>
            <p className="mt-2 text-sm text-muted">
              AI-assisted product guidance for choosing the right tax software.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/products" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Compare
                </Link>
              </li>
              <li>
                <Link href="/recommend" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Recommendation Wizard
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Disclaimer</h4>
            <p className="mt-3 text-sm text-muted">
              This application provides general product guidance only and is not
              tax, legal, or financial advice.
            </p>
          </div>
        </div>
        <p className="mt-8 border-t border-slate-100 pt-6 text-center text-sm text-muted dark:border-slate-800">
          © {new Date().getFullYear()} TaxWise AI. Fictional assignment project.
        </p>
      </div>
    </footer>
  );
}
