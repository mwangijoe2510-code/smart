import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { PrivacyContact } from "@/components/layout/privacy-contact";
import { CookieSettingsLink } from "@/components/layout/cookie-banner";
import { IMAGES } from "@/data/images";

export const metadata: Metadata = { title: "Privacy and Cookies" };

const sections: [string, React.ReactNode][] = [
  ["What we collect", <>
    <p>When you <strong>book</strong> we collect your name, phone number, the services, barber, date and time you choose, and, only if you give them, your email address and notes. When you <strong>send a message</strong> we collect your name, your phone or email, and your message. When you <strong>write a review</strong> we collect your name, rating and review text.</p>
  </>],
  ["Why we use it", <p>To run your appointment: confirm it, remind you, and contact you if something changes. To answer your messages. To show your review on the website once the shop has approved it. We do not sell your details and we do not use them for advertising.</p>],
  ["Who can see it", <p>The shop&apos;s staff, through the private admin area. To deliver emails and text messages, and to store the data, we use service providers (our website host, our database, our email service and, if switched on, an SMS service). They handle your details only to provide that service.</p>],
  ["How long we keep it", <p>For as long as we need it to run the shop&apos;s appointments and records. You can ask us to delete your details at any time.</p>],
  ["Cookies and storage", <>
    <p>A cookie is a small file a website saves in your browser. This site uses:</p>
    <ul className="mt-2 list-disc space-y-1 pl-5">
      <li><strong>Essential storage.</strong> Your cookie choice is remembered in your browser. Staff logging in to the admin area get a secure login cookie. Neither tracks you.</li>
      <li><strong>Google Maps.</strong> The map on the Contact page only loads when you press &quot;Load map&quot;. Google may then set its own cookies, under Google&apos;s privacy policy.</li>
      <li><strong>Photos.</strong> Some pictures on the site are loaded from other web addresses, which can see that your browser asked for them.</li>
    </ul>
    <p className="mt-2">We do not use advertising or analytics cookies. If that ever changes, we will ask first, and this page will say so. You can change your choice at any time: <CookieSettingsLink className="font-bold text-brand-light underline" />.</p>
  </>],
  ["Your rights", <p>You can ask to see, correct or delete the details we hold about you, or object to how we use them. Contact us using the details below. Kenya&apos;s Data Protection Act, 2019 also lets you complain to the Office of the Data Protection Commissioner.</p>],
];

export default function Page() {
  return (<>
    <PageHero eyebrow="Your data" title="Privacy and cookies" text="What we collect, why, and the choices you have." image={IMAGES.chairs} />
    <section className="section"><div className="wrap max-w-3xl">
      <div className="space-y-10">{sections.map(([h, body]) => <section key={h}><h2 className="text-3xl">{h}</h2><div className="mt-3 space-y-3 leading-relaxed text-fog">{body}</div></section>)}
        <section><h2 className="text-3xl">Contact us about your data</h2><PrivacyContact /></section>
      </div>
    </div></section>
  </>);
}
