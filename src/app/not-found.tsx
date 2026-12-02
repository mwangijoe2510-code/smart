import Link from "next/link";
export default function NotFound() {
  return (<main className="grid min-h-screen place-items-center p-6 text-center"><div><p className="eyebrow">404</p><h1 className="h2">That page isn&apos;t here</h1><Link href="/" className="btn btn-primary mt-6">Back to home</Link></div></main>);
}
