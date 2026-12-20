import {
  ArrowUpRight,
  BellRing,
  Bookmark,
  Check,
  Plus,
  ShieldCheck,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LicenseLink } from "@/components/analytics";
import { Header } from "@/components/chrome";
import { Bloom, Mac, Meet } from "@/components/marks";
import { Demo, Walkthrough } from "@/components/preview";
import {
  features,
  googleAccess,
  product,
  questions,
  siteOrigin,
} from "@/lib/product";
import { metadataFor } from "@/lib/pages";
import { conflictExample } from "@/lib/guides";

export const metadata = metadataFor("");

function Hero() {
  return (
    <div className="hero">
      <Header />
      <div className="intro wrap" id="main">
        <div className="pitch">
          <div className="mac-label">
            <Mac size={15} /> Morrow for Mac · Private preview
          </div>
          <h1>
            Your meetings,
            <br />
            <em>one click away.</em>
          </h1>
          <p>{product.description}</p>
          <div className="actions">
            <LicenseLink className="button primary" href="#pricing">
              View license <span className="priceTag">{product.price}</span>
            </LicenseLink>
            <Walkthrough />
          </div>
          <small>{product.license}</small>
        </div>
        <Demo />
      </div>
    </div>
  );
}

function Highlights() {
  return (
    <section id="features" className="wrap section">
      <div className="kicker">Features</div>
      <h2>
        A quieter way to <em>meet.</em>
      </h2>
      <div className="highlights">
        {features.map(({ title, text }, index) => (
          <article key={title}>
            <div className="visual" aria-hidden={index !== 1}>
              {index === 0 ? (
                <div className="notice">
                  <Bloom size={30} />
                  <div>
                    <strong>Design sync</strong>
                    <small>Starts in 2 minutes</small>
                  </div>
                  <b>
                    Join <ArrowUpRight size={14} />
                  </b>
                </div>
              ) : index === 1 ? (
                <Image
                  src="/calendar.png"
                  alt="Morrow’s monthly calendar with dots marking days that have meetings"
                  width={864}
                  height={1454}
                  sizes="300px"
                />
              ) : (
                <div className="stack">
                  {["Team room", "Daily standup", "Design review"].map(
                    (room) => (
                      <div key={room}>
                        <Meet />
                        {room}
                        <Bookmark size={15} />
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="extras">
        <div>
          <BellRing />
          <strong>Reminders on your terms</strong>
          <p>
            Choose a countdown, a notification or a full-screen reminder. Hide
            meeting titles while sharing your screen.{" "}
            <Link href="/mac-meeting-reminders">Set up alerts</Link>
          </p>
        </div>
        <div>
          <Video />
          <strong>Need a link right now?</strong>
          <p>
            Create a Google Meet link from the menu bar, without adding a
            calendar event.{" "}
            <Link href="/morrow#instant-link">Create a link</Link>
          </p>
        </div>
        <div className="googleAccess">
          <ShieldCheck />
          <strong>{googleAccess.heading}</strong>
          <p>
            {googleAccess.body} <Link href="/privacy">Privacy policy</Link>
          </p>
        </div>
      </div>
      <nav className="guideNav" aria-label="Mac meeting guides">
        <Link className="productLink" href="/morrow">
          How to use Morrow for Mac <ArrowUpRight size={16} />
        </Link>
        <Link className="productLink" href={conflictExample[1]}>
          {conflictExample[0]} <ArrowUpRight size={16} />
        </Link>
        <Link className="productLink" href="/google-meet-wrong-account">
          Meet opening the wrong account? <ArrowUpRight size={16} />
        </Link>
        <Link className="productLink" href="/morrow-vs-meetingbar">
          Morrow vs MeetingBar <ArrowUpRight size={16} />
        </Link>
        <Link
          className="productLink"
          href="/google-calendar-apple-calendar-mac"
        >
          Sync Google Calendar on Mac <ArrowUpRight size={16} />
        </Link>
        <Link className="productLink" href="/google-calendar-mac-widget">
          Add a Mac calendar widget <ArrowUpRight size={16} />
        </Link>
        <Link className="productLink" href="/mac-meeting-reminders">
          Full-screen meeting reminders <ArrowUpRight size={16} />
        </Link>
      </nav>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="wrap purchase">
      <div>
        <div className="kicker">Pricing</div>
        <h2>
          One license.
          <br />
          <em>Two Macs.</em>
        </h2>
        <p>{product.compatibility}</p>
        <Link href="/license">
          How activation works <ArrowUpRight size={16} />
        </Link>
      </div>
      <article>
        <div className="plan">
          <Bloom /> Morrow for Mac <span>Test mode</span>
        </div>
        <div className="cost">
          {product.price} <small>USD · one time</small>
        </div>
        <ul>
          {product.benefits.map((item) => (
            <li key={item}>
              <Check />
              {item}
            </li>
          ))}
        </ul>
        <a className="button primary" href={product.checkout} rel="noreferrer">
          Open test checkout <ArrowUpRight size={18} />
        </a>
        <small>{product.availability}</small>
      </article>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: product.name,
            alternateName: "Morrow for Mac",
            operatingSystem: product.compatibility,
            applicationCategory: "BusinessApplication",
            description: product.description,
            featureList: features.map(({ title }) => title),
            ...(siteOrigin
              ? {
                  "@id": siteOrigin + "/#app",
                  url: siteOrigin + "/",
                  screenshot: siteOrigin + "/calendar.png",
                  softwareHelp: {
                    "@type": "WebPage",
                    url: siteOrigin + "/support",
                  },
                  mainEntityOfPage: {
                    "@type": "WebPage",
                    "@id": siteOrigin + "/",
                    isPartOf: {
                      "@type": "WebSite",
                      "@id": siteOrigin + "/#website",
                      name: product.name,
                      alternateName: "Morrow for Mac",
                      url: siteOrigin + "/",
                    },
                  },
                }
              : {}),
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Hero />
      <Highlights />
      <Pricing />
      <section className="wrap section faq" id="faq">
        <div>
          <div className="kicker">FAQ</div>
          <h2>
            Common <em>questions.</em>
          </h2>
          <Link href="/support">
            Visit support <ArrowUpRight size={17} />
          </Link>
        </div>
        <div>
          {questions.map(([question, answer, id]) => (
            <details key={id} name="faq">
              <summary>
                {question}
                <Plus size={20} />
              </summary>
              <p id={id}>{answer}</p>
              <a
                className="answerLink"
                href={"#" + id}
                aria-label={"Link to this answer — " + question}
              >
                Link to this answer
              </a>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
