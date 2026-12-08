import type { Metadata } from "next";
import Link from "next/link";
import BlogCover from "@/components/BlogCover";
import { notFound } from "next/navigation";
import { ArrowLeft} from "lucide-react";
import { posts, getPost, formatDate } from "@/lib/blog";
import { PageHero, GoodbyeBanner } from "@/components/brand";

const BASE = "https://hireapestie.com.au";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `${BASE}/blog/${post.slug}`;
  const images = post.image ? [{ url: post.image, width: 1200, height: 630, alt: post.title }] : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    keywords: [post.category, "pest control Melbourne", "pest control advice", "Hire a Pestie"].filter(Boolean) as string[],
    authors: [{ name: "Hire a Pestie" }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.date,
      authors: ["Hire a Pestie"],
      section: post.category,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      ...(post.image ? { images: [post.image] } : {}),
    },
    alternates: { canonical: url },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BlogPosting",
                "@id": `${BASE}/blog/${post.slug}#post`,
                mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE}/blog/${post.slug}` },
                headline: post.title,
                description: post.excerpt,
                datePublished: post.date,
                dateModified: post.date,
                articleSection: post.category,
                ...(post.image ? { image: [`${BASE}${post.image}`] } : {}),
                author: { "@type": "Organization", name: "Hire a Pestie", url: BASE },
                publisher: {
                  "@type": "Organization",
                  name: "Hire a Pestie",
                  logo: { "@type": "ImageObject", url: `${BASE}/logo.png` },
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: BASE },
                  { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blog` },
                  { "@type": "ListItem", position: 3, name: post.title, item: `${BASE}/blog/${post.slug}` },
                ],
              },
            ],
          }),
        }}
      />

      <article>
        <PageHero
          eyebrow={post.category}
          title={post.title}
          text={`${formatDate(post.date)} · ${post.readMinutes} min read`}
          image={post.image ?? "/service-pests.jpg"}
          actions={false}
        >
          <Link href="/blog" className="inline-flex items-center gap-1.5 mt-5 text-white text-sm font-semibold hover:underline">
            <ArrowLeft className="w-4 h-4" /> All posts
          </Link>
        </PageHero>

        <div className="max-w-3xl mx-auto px-6 py-10">
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-violet-100 shadow-card mb-8">
            <BlogCover post={post} priority sizes="(min-width: 768px) 768px, 100vw" />
          </div>

          <div className="space-y-4 text-ink-700 text-base md:text-lg leading-relaxed">
            {post.content.map((b, i) => {
              if (b.type === "h2") return <h2 key={i} className="font-display font-bold text-2xl text-ink-900 pt-4">{b.text}</h2>;
              if (b.type === "ul")
                return (
                  <ul key={i} className="list-disc pl-6 space-y-1.5 marker:text-violet-600">
                    {b.items.map((it) => <li key={it}>{it}</li>)}
                  </ul>
                );
              return <p key={i}>{b.text}</p>;
            })}
          </div>

          <div className="-mx-4 mt-6">
            <GoodbyeBanner title="Ready to evict the uninvited guests?" text="Get a free, no-obligation quote in minutes." />
          </div>

          {others.length > 0 && (
            <div className="mt-12">
              <h2 className="font-display font-bold text-xl text-ink-900 mb-4">Keep reading</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {others.map((o) => (
                  <Link key={o.slug} href={`/blog/${o.slug}`} className="p-4 bg-white border border-violet-100 rounded-2xl shadow-card hover:-translate-y-0.5 transition-transform">
                    <p className="text-ink-300 text-xs mb-1">{o.category}</p>
                    <p className="font-semibold text-ink-900 leading-snug">{o.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </>
  );
}
