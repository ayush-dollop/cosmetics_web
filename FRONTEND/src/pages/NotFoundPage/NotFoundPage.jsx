import { useState } from "react";
import { FaArrowLeft, FaArrowRight, FaHome, FaSearch } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

function NotFoundPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden bg-[var(--bg-secondary)] px-4 py-14 sm:px-6 sm:py-20">
      <title>Page not found | Cosmetics Store</title>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-[var(--primary-light)] opacity-70 blur-3xl sm:size-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 -z-10 size-72 rounded-full bg-[var(--secondary-light)] opacity-70 blur-3xl sm:size-96"
      />

      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-color)] shadow-sm lg:mx-0">
            <span className="size-2 animate-pulse rounded-full bg-[var(--primary-color)]" />
            Error 404 · Page not found
          </p>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
            Looks like this
            <span className="block text-[var(--primary-color)]">page went missing.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[var(--text-secondary)] sm:text-lg lg:mx-0">
            The page may have moved, or the link may be out of date. Let&apos;s
            get you back to something beautiful.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex w-full max-w-xl items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-lg shadow-slate-900/5 focus-within:border-[var(--primary-color)] focus-within:ring-4 focus-within:ring-[var(--primary-glow)] lg:mx-0"
            role="search"
          >
            <FaSearch
              aria-hidden="true"
              className="ml-3 shrink-0 text-[var(--text-tertiary)]"
            />
            <label className="sr-only" htmlFor="not-found-search">
              Search products
            </label>
            <input
              id="not-found-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for your next favourite..."
              className="min-w-0 flex-1 border-0 bg-transparent px-2 py-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:ring-0"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--primary-color)] px-4 py-3 text-sm font-bold text-white transition hover:bg-[var(--primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)]"
            >
              Search
              <FaArrowRight aria-hidden="true" className="text-xs" />
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary-color)] px-5 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--primary-hover)] sm:w-auto"
            >
              <FaHome aria-hidden="true" />
              Back to home
            </Link>
            <Link
              to="/products"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-3 font-bold text-[var(--text-primary)] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)] sm:w-auto"
            >
              Explore products
              <FaArrowRight aria-hidden="true" className="text-xs" />
            </Link>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] sm:w-auto"
            >
              <FaArrowLeft aria-hidden="true" />
              Go back
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="order-1 mx-auto flex aspect-square w-full max-w-sm items-center justify-center sm:max-w-md lg:order-2 lg:max-w-lg"
        >
          <div className="relative flex aspect-square w-full items-center justify-center rounded-[2.5rem] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl shadow-rose-900/10 sm:rounded-[3rem]">
            <div className="absolute inset-5 rounded-[2rem] border border-dashed border-[var(--border-color)] sm:inset-8 sm:rounded-[2.5rem]" />
            <div className="absolute left-[15%] top-[17%] size-3 rounded-full bg-[var(--secondary-color)] shadow-[0_0_24px_var(--secondary-color)]" />
            <div className="absolute right-[18%] top-[28%] size-2 rounded-full bg-[var(--primary-color)] shadow-[0_0_20px_var(--primary-glow)]" />
            <div className="absolute bottom-[21%] left-[23%] size-2 rounded-full bg-[var(--primary-color)] shadow-[0_0_20px_var(--primary-glow)]" />

            <div className="relative flex size-52 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--bg-card),var(--primary-light))] shadow-inner sm:size-72">
              <span className="select-none bg-gradient-to-br from-[var(--primary-color)] via-rose-400 to-[var(--secondary-color)] bg-clip-text text-[7rem] font-black leading-none tracking-[-0.1em] text-transparent sm:text-[10rem]">
                404
              </span>
              <span className="absolute -right-1 top-7 grid size-14 place-items-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] text-2xl shadow-lg sm:right-1 sm:top-10 sm:size-16">
                ✨
              </span>
              <span className="absolute -bottom-1 left-3 grid size-12 place-items-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xl shadow-lg sm:bottom-2 sm:left-5 sm:size-14">
                💄
              </span>
            </div>

            <div className="absolute bottom-5 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] shadow-md sm:bottom-8 sm:px-5 sm:text-sm">
              Your beauty journey is still on track
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
