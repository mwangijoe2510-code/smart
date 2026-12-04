"use client";
import Link from "next/link";
import { useRepo } from "@/hooks/use-repo";
import { serviceRepo } from "@/services/service-service";
import { priceLabel } from "@/lib/utils";

export function Ticker() {
  const list = useRepo(serviceRepo).data.filter((s) => s.published);
  if (!list.length) return <div className="brand-rule" />;
  const row = (copy: number) => (<ul aria-hidden={copy > 0} className="flex shrink-0 items-center">{[...list, ...list].map((s, i) => <li key={i}><Link tabIndex={copy > 0 || i >= list.length ? -1 : 0} href={`/booking?service=${s.id}`} className="display flex items-center gap-3 whitespace-nowrap px-5 py-3 text-lg hover:underline">{s.name}<span className="font-sans text-sm font-extrabold">{priceLabel(s.price, s.startingPrice)}</span><span aria-hidden className="pl-5">✂</span></Link></li>)}</ul>);
  return (<div className="ticker-wrap overflow-hidden bg-brand text-paper"><div className="ticker flex w-max">{row(0)}{row(1)}</div></div>);
}
