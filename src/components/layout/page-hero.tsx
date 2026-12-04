import { Photo } from "@/components/ui/photo";
export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text: string; image: string }) {
  return (
    <section className="relative border-b border-brand/40">
      <Photo src={image} alt="" eager className="absolute inset-0" />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="wrap rise relative py-14 sm:py-20"><p className="eyebrow">{eyebrow}</p><h1 className="mt-3 max-w-2xl text-4xl sm:text-5xl">{title}</h1><p className="mt-4 max-w-xl text-fog">{text}</p></div>
    </section>
  );
}
