import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { LicenseLink } from "@/components/analytics";
import { Header } from "@/components/chrome";
import { ConflictExample } from "@/components/conflict-example";
import { articles, guides, type Section } from "@/lib/guides";
import { metadataFor } from "@/lib/pages";
import {
  googlePolicy,
  previewSupport,
  siteOrigin,
  supportEmail,
} from "@/lib/product";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(guides).map((guide) => ({ guide }));
}

type Props = { params: Promise<{ guide: string }> };
async function getKey(props: Props) {
  const { guide } = await props.params;
  if (!Object.hasOwn(guides, guide)) notFound();
  return guide as keyof typeof guides;
}

export async function generateMetadata(props: Props) {
  return metadataFor(await getKey(props));
}

export default async function GuidePage(props: Props) {
  const key = await getKey(props);
  const guide = guides[key];
  const sections: readonly Section[] = guide.sections;
  const article = Object.hasOwn(articles, key);
  const url = siteOrigin + "/" + key;
  const modified = "2026-12-20";
  const sources = new Set(
    sections.flatMap(
      ({ links }) =>
        links
          ?.map(([, href]) => href)
          .filter((href) => href.startsWith("https://")) ?? [],
    ),
  );
  return (
    <div className="guide">
      {article && siteOrigin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: guide.title,
              description: guide.description,
              isPartOf: { "@id": siteOrigin + "/#website" },
              mentions: {
                "@id": siteOrigin + "/#app",
                "@type": "SoftwareApplication",
                name: "Morrow for Mac",
                url: siteOrigin + "/",
              },
              author: {
                "@type": "Organization",
                name: "Morrow",
                url: siteOrigin + "/",
              },
              url,
              mainEntityOfPage: url,
              dateModified: modified,
              citation: Array.from(sources),
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <Header />
      <main id="main">
        <Link href="/">
          <ArrowLeft size={15} /> Back to Morrow
        </Link>
        <h1>{guide.title}</h1>
        <p>{guide.description}</p>
        {article && (
          <div className="guideByline">
            Morrow · Updated <time dateTime={modified}>December 20, 2026</time>
          </div>
        )}
        {sections.map(({ id, heading, body, steps, links, comparison }) => (
          <section key={heading} id={id}>
            <h2>{heading}</h2>
            <p>{body}</p>
            {id === "calendar-conflict" && <ConflictExample />}
            {key === "morrow" && id === "connect" && (
              <div className="calendarShot">
                <Image
                  src="/calendar.png"
                  alt="Morrow’s Calendar tab with November 23 selected and dots under dates with meetings"
                  width={864}
                  height={1454}
                  sizes="(max-width: 540px) 70vw, 360px"
                />
              </div>
            )}
            {steps && (
              <ol className="guideSteps">
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
            {comparison && (
              <table className="comparison">
                <caption>MeetingBar and Morrow on macOS</caption>
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">MeetingBar</th>
                    <th scope="col">Morrow</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map(([task, meetingBar, morrow]) => (
                    <tr key={task}>
                      <th scope="row">{task}</th>
                      <td>{meetingBar}</td>
                      <td>{morrow}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {links && (
              <div className="guideLinks">
                {links.map(([label, href]) => (
                  <Link href={href} key={href}>
                    {label}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        ))}
        {key === "morrow" && (
          <LicenseLink href="/#pricing">
            View pricing and test checkout <ArrowUpRight size={15} />
          </LicenseLink>
        )}
        {key === "privacy" && (
          <a href={googlePolicy}>
            Google API Services User Data Policy <ArrowUpRight size={15} />
          </a>
        )}
        {key === "support" ? (
          <>
            <section>
              <h2>Contact the team</h2>
              {supportEmail ? (
                <a href={"mailto:" + supportEmail}>{supportEmail}</a>
              ) : (
                <p>{previewSupport}</p>
              )}
            </section>
            <Link href="/license">
              Read the activation guide <ArrowUpRight size={15} />
            </Link>
          </>
        ) : (
          <Link href="/support">
            Morrow support <ArrowUpRight size={15} />
          </Link>
        )}
      </main>
    </div>
  );
}
