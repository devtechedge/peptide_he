import { Reveal } from './Reveal';

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-[#08101c] text-[#f5f3ee] border-b border-[#1e3047] py-16 lg:py-22">
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal className="space-y-5 max-w-3xl">
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#4ec3c7]">
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.06] tracking-tight text-balance">
            {title}
          </h1>
          <p className="text-base sm:text-[17px] text-[#c3cedc] max-w-2xl leading-[1.65]">
            {description}
          </p>
          {children}
        </Reveal>
      </div>
    </section>
  );
}
