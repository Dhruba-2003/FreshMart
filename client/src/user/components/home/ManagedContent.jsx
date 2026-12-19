import React from "react";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Leaf,
  Layers,
  Star,
} from "lucide-react";
import Reveal from "./Reveal";

const badgeIcons = [ShieldCheck, Truck, RotateCcw];
const featureIcons = [Leaf, Layers, Truck, ShieldCheck, RotateCcw];
export function ManagedHero({ content, badges }) {
  return (
    <section id="home" className="bg-white pt-5 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <span className="text-xs font-bold tracking-widest text-green-700 uppercase">
            {content.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 mt-3">
            {content.title}
          </h1>
          <p className="mt-4 text-sm text-slate-600 max-w-lg">
            {content.description}
          </p>
          <a
            href={content.link || "#shop"}
            className="inline-flex mt-5 px-6 py-3 rounded-full bg-green-800 text-white text-sm font-semibold"
          >
            {content.button} <ArrowRight className="ml-2 w-4 h-4" />
          </a>
          <div className="grid sm:grid-cols-3 gap-4 pt-6">
            {badges.map((b, i) => {
              const Icon = badgeIcons[i % badgeIcons.length];
              return (
                <div key={i} className="flex gap-2 items-center">
                  <Icon className="text-green-700 w-6 h-6" />
                  <div className="text-xs">
                    <b>{b.title}</b>
                    <p>{b.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <img src={content.imageUrl} alt="" className="w-full object-contain" />
      </div>
    </section>
  );
}
export function ManagedPromos({ items }) {
  return (
    <Reveal className="py-3" stagger>
      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-4">
        {items.map((p, i) => (
          <div
            key={i}
            data-reveal-item
            className="relative overflow-hidden rounded-2xl bg-green-50 border border-green-100 p-6 flex items-center min-h-40"
          >
            <div className="z-10 max-w-[55%]">
              <h3 className="font-bold">{p.title}</h3>
              <p className="text-xl font-black my-2">{p.text}</p>
              <a
                href={p.link || "#shop"}
                className="inline-block bg-green-800 text-white rounded-full px-4 py-2 text-xs font-bold"
              >
                {p.button}
              </a>
            </div>
            <img
              src={p.imageUrl}
              alt=""
              className="absolute right-2 bottom-2 w-2/5 max-h-full object-contain"
            />
          </div>
        ))}
      </div>
    </Reveal>
  );
}
export function ManagedFeatures({ items }) {
  return (
    <Reveal className="py-12 sm:py-16 lg:py-20 bg-white" stagger>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-9 sm:mb-12">
          Why Choose FreshMart?
        </h2>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-8 sm:gap-x-8">
          {items.map((f, i) => {
            const Icon = featureIcons[i % featureIcons.length];
            return (
              <div key={i} data-reveal-item className="text-center w-36 lg:w-44">
                <Icon className="mx-auto text-green-700 w-14 h-14 sm:w-16 sm:h-16 bg-green-50 rounded-full p-3" />
                <h3 className="text-base sm:text-lg font-semibold mt-4">{f.title}</h3>
              </div>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}
export function ManagedTestimonials({ items }) {
  return (
    <Reveal className="py-12 sm:py-16 lg:py-20 bg-green-50" stagger>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-9 sm:mb-12">
          What Our Customers Say
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {items.map((t, i) => (
            <div
              key={i}
              data-reveal-item
              className="rounded-2xl bg-white border border-green-100 p-6 sm:p-8 flex flex-col gap-5"
            >
              <img
                src={t.imageUrl}
                alt=""
                className="w-14 h-14 rounded-full object-cover"
              />
              <div>
                <p className="text-lg leading-relaxed text-slate-800">{t.text}</p>
                <b className="text-base block mt-5">{t.name}</b>
                <div className="flex gap-1 mt-1" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from(
                    { length: Math.min(5, Math.max(0, Number(t.rating) || 0)) },
                    (_, j) => (
                      <Star
                        key={j}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
