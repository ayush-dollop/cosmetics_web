import { Link } from "react-router-dom";
import { FiArrowRight, FiBookOpen, FiCalendar, FiScissors, FiUsers } from "react-icons/fi";

const STUDIO_CARDS = [
  {
    eyebrow: "Bridal & Occasion",
    title: "Makeup Services",
    description:
      "Bridal, Engagement, HD, Photoshoot, and 1-on-1 Personal Makeup Sessions tailored to your undertone.",
    cta: "Explore Services",
    to: "/services",
    Icon: FiScissors,
  },
  {
    eyebrow: "Certified Collective",
    title: "Our Makeup Artists",
    description:
      "Browse artist portfolios, specializations, and live studio or on-location availability.",
    cta: "Meet Artists",
    to: "/artists",
    Icon: FiUsers,
  },
  {
    eyebrow: "Real-Time Slots",
    title: "Book Appointment",
    description:
      "Pick your service, artist, date, and open time slot with instant booking confirmation.",
    cta: "Reserve Slot",
    to: "/book",
    Icon: FiCalendar,
  },
  {
    eyebrow: "Editorial & Guides",
    title: "Beauty Journal",
    description:
      "Skincare science, bridal preparation rituals, and shade-matching tutorials from our studio.",
    cta: "Read Journal",
    to: "/journal",
    Icon: FiBookOpen,
  },
];

export default function StudioHighlightSection() {
  return (
    <section className="bg-[#FAF7F2] dark:bg-[#120E0D] py-14 sm:py-20 border-t border-[#EDE3D8] dark:border-[#362B27] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0] mb-1.5">
              Where Beauty Meets Artistry
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              Lumina Beauty Studio &amp; Services
            </h2>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] self-start sm:self-auto"
          >
            <span>Book an Appointment</span>
            <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STUDIO_CARDS.map(({ eyebrow, title, description, cta, to, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D9A6A0] hover:shadow-lg"
            >
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] text-[#D9A6A0]">
                <Icon className="text-lg" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9A6A0]">
                {eyebrow}
              </span>
              <h3 className="mt-1 font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                {description}
              </p>
              <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0] group-hover:translate-x-1 transition-transform">
                <span>{cta}</span>
                <FiArrowRight />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
