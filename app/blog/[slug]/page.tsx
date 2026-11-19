import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { CTASection } from "@/components/ui/CTASection";
import { getBlogBySlug, getAllBlogPosts } from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { markdownToHtml } from "@/lib/markdown";
import { createMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return {};

  const base = createMetadata({
    // Shorter search title where the headline is too long to fit (the on-page headline is unchanged).
    title: `${post.seoTitle ?? post.title} | ${SITE_NAME}`,
    description: post.description,
    path: `/blog/${post.slug}`,
  });

  const imageUrl = post.image ? `${SITE_URL}${post.image}` : undefined;

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      images: imageUrl
        ? [{ url: imageUrl, alt: post.imageAlt || post.title }]
        : base.openGraph && "images" in base.openGraph
          ? base.openGraph.images
          : undefined,
    },
    twitter: {
      ...base.twitter,
      card: "summary_large_image",
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) notFound();
  // Cross-link posts so each has more than one internal link (previously only from /blog).
  const morePosts = getAllBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const html = markdownToHtml(post.content);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
    { label: post.title },
  ];

  return (
    <>
      <PageJsonLd
        breadcrumbs={crumbs}
        extra={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.updated || post.date,
          image: post.image ? `${SITE_URL}${post.image}` : undefined,
          inLanguage: "en-GB",
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
          },
          mainEntityOfPage: url,
          url,
        }}
      />

      {post.image ? (
        <div className="relative mx-auto h-[min(28rem,55vw)] w-full max-w-5xl border-b border-rule">
          <Image
            src={post.image}
            alt={post.imageAlt || post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <article className="prose-content mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-6 not-prose text-sm text-body/70">
          <Link href="/" className="hover:text-ember">
            Home
          </Link>
          {" / "}
          <Link href="/blog" className="hover:text-ember">
            Blog
          </Link>
          {" / "}
          <span className="text-ink">{post.title}</span>
        </nav>

        <p className="not-prose text-[11px] font-semibold uppercase tracking-widest text-body/70">
          <time dateTime={post.updated || post.date}>
            {new Date(post.updated || post.date).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          <span className="mx-2">·</span>
          <span className="normal-case tracking-normal">{post.readingTime}</span>
        </p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-body">{post.description}</p>

        <div className="mt-10" dangerouslySetInnerHTML={{ __html: html }} />

        {morePosts.length > 0 ? (
          <nav aria-labelledby="more-from-blog" className="mt-12">
            <h2 id="more-from-blog" className="text-lg font-semibold">
              More from the blog
            </h2>
            <ul className="mt-4 space-y-3">
              {morePosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="font-semibold text-ember hover:text-ember-deep">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <p className="not-prose mt-12 border-t border-rule pt-8 text-sm">
          <Link href="/blog" className="font-semibold text-ember hover:text-ember-deep">
            Back to the blog
          </Link>
          <span className="mx-3 text-body/40">·</span>
          <Link href="/how-to-instruct" className="font-semibold text-ember hover:text-ember-deep">
            How to refer
          </Link>
        </p>
      </article>

      <CTASection />
    </>
  );
}
