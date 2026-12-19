import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Header } from "@/components/chrome";
import { guides } from "@/lib/guides";
import { metadataFor } from "@/lib/pages";
import { supportEmail } from "@/lib/product";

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
  return (
    <div className="guide">
      <Header />
      <main id="main">
        <Link href="/">
          <ArrowLeft size={15} /> Back to Morrow
        </Link>
        <h1>{guide.title}</h1>
        <p>{guide.description}</p>
        {key === "morrow" && (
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
        {guide.sections.map(({ heading, body }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        {key === "morrow" && (
          <Link href="/#pricing">
            View pricing and test checkout <ArrowUpRight size={15} />
          </Link>
        )}
        {key === "privacy" && (
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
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
                <p>
                  For private testing, reply to your invitation so the team can
                  follow up with you directly.
                </p>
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
