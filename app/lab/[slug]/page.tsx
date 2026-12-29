import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { TrackedNextLink } from "@/components/TrackedLink";
import { replyHref } from "@/lib/postReply";
import ZoomableImage from "@/components/ZoomableImage";
import PageShell from "@/components/PageShell";
import ShareRow from "@/components/writing/ShareRow";
import BackLink from "@/components/writing/BackLink";
import TagPill from "@/components/lab/TagPill";
import ReadingProgress from "@/components/writing/ReadingProgress";
import { getAllLabPosts, getLabPostBySlug, type LabPost } from "@/lib/lab";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/schema";
import { buildArticleMetadata } from "@/lib/articleMetadata";
import { getReadingTime, formatDate } from "@/lib/posts";
import { HeadingLink, MdxBlockquote, MdxLink, MdxTable, MdxTh, MdxTd } from "@/components/writing/MdxComponents";
import { extractTextContent, headingId } from "@/lib/mdxUtils";
import { CodeBlockFigure, CodePre, InlineCode } from "@/components/writing/CodeBlock";
import MarkdownDemoServer from "@/components/writing/MarkdownDemoServer";
import rehypePrettyCode from "rehype-pretty-code";
import rehypePrettyCodeOptions from "@/lib/rehypePrettyCode";
import remarkGfm from "remark-gfm";
import TicketBlock from "@/components/writing/TicketBlock";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ReactNode } from "react";

function LabMdxImage({ src, alt }: Readonly<{ src?: string; alt?: string }>) {
  if (!src) return null;
  return (
    <figure className="my-8">
      <ZoomableImage src={src} alt={alt ?? ""}>
        <span className="relative block aspect-[3/2] w-full overflow-hidden rounded-lg border border-[#BA7517]/10">
          <Image src={src} alt={alt ?? ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, (max-width: 1535px) 848px, 912px" className="object-contain" />
        </span>
      </ZoomableImage>
    </figure>
  );
}

function LabMdxParagraph({ children }: Readonly<{ children?: ReactNode }>) {
  const childArray = Array.isArray(children) ? children : [children];
  const hasImage = childArray.some(
    (child) => typeof child === "object" && child !== null && "type" in child && (child as { type: unknown }).type === LabMdxImage
  );
  if (hasImage) return <>{children}</>;
  return <p>{children}</p>;
}

function LabMdxH2({ children }: Readonly<{ children?: ReactNode }>) {
  const id = headingId(extractTextContent(children));
  return (
    <h2 id={id} className="mt-12 mb-6 flex scroll-mt-24 items-start gap-2.5">
      <span className="mt-0.5 shrink-0 font-mono text-[13px] text-[#BA7517]" aria-hidden="true">
        &gt;_
      </span>
      <HeadingLink id={id}>{children}</HeadingLink>
      <span className="hidden h-px w-10 bg-gradient-to-r from-[#BA7517]/30 to-transparent sm:block" />
    </h2>
  );
}

const mdxComponents = {
  h2: LabMdxH2,
  img: LabMdxImage,
  p: LabMdxParagraph,
  figure: CodeBlockFigure,
  pre: CodePre,
  code: InlineCode,
  blockquote: MdxBlockquote,
  a: MdxLink,
  table: MdxTable,
  th: MdxTh,
  td: MdxTd,
  MarkdownDemo: MarkdownDemoServer,
  TicketBlock,
};

export function generateStaticParams() {
  return getAllLabPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  { params }: Readonly<{ params: Promise<{ slug: string }> }>
): Promise<Metadata> {
  const { slug } = await params;
  const post = getLabPostBySlug(slug);
  if (!post) return {};
  return buildArticleMetadata(post, "lab", slug);
}


/* Cover width = column - 48px padding + 2 × margin (976, 2xl 1104); inline images = column (848, 2xl 912). Keep `sizes` in step. */
function PostHeader({ post }: Readonly<{ post: LabPost }>) {
  return (
    <>
      <header className="mb-8">
        <span className="font-mono text-[11px] text-[#BA7517]/80">
          {formatDate(post.date)} · {getReadingTime(post.content)} min read
        </span>
        <h1 className="mt-2 font-mono text-3xl font-bold tracking-tight text-white sm:text-4xl 2xl:text-5xl">
          {post.title}
        </h1>
        <p className="mt-3 text-lg text-neutral-500 2xl:text-xl">
          {post.description}
        </p>
        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <TagPill key={tag} tag={tag} />
            ))}
          </div>
        )}
      </header>
      <div className="relative -mx-0 mb-10 aspect-[3/2] w-[calc(100%)] overflow-hidden rounded-lg sm:-mx-8 sm:w-[calc(100%+4rem)] lg:-mx-16 lg:w-[calc(100%+8rem)] 2xl:-mx-24 2xl:w-[calc(100%+12rem)]">
        <Image src={post.coverImage} alt={post.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, (max-width: 1535px) 976px, 1104px" className="object-cover" priority />
      </div>
    </>
  );
}

function PostEnding({ title, slug }: Readonly<{ title: string; slug: string }>) {
  return (
    <div className="mt-16">
      <div className="flex items-center justify-center gap-2 text-neutral-700">
        <span>*</span><span>*</span><span>*</span>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <ShareRow title={title} slug={slug} basePath="lab" />
      </div>
      <p className="mt-12 border-t border-[#BA7517]/10 pt-8 text-center text-[13px] text-neutral-500">
        <TrackedNextLink href="/lab" eventName="cta-click" eventData={{ cta: "back to lab", page: `/lab/${slug}` }} className="group relative inline-block border-b border-dashed border-[#BA7517]/40 text-[#BA7517] transition-colors hover:text-[#BA7517]/80">
          <span className="absolute inset-0 -m-4 rounded-full opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "radial-gradient(circle, rgba(186,117,23,0.06) 0%, transparent 70%)" }} />
          <span className="relative">See all experiments &rarr;</span>
        </TrackedNextLink>
        <span className="mx-3">&middot;</span>
        <TrackedNextLink href={replyHref(title)} eventName="cta-click" eventData={{ cta: "want to talk about this", page: `/lab/${slug}` }} className="group relative inline-block border-b border-dashed border-[#BA7517]/40 text-[#BA7517] transition-colors hover:text-[#BA7517]/80">
          <span className="absolute inset-0 -m-4 rounded-full opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "radial-gradient(circle, rgba(186,117,23,0.06) 0%, transparent 70%)" }} />
          <span className="relative">Want to talk about this? &rarr;</span>
        </TrackedNextLink>
        <span className="mx-3">&middot;</span>
        <TrackedNextLink href="/writing" eventName="cta-click" eventData={{ cta: "prefer essays", page: `/lab/${slug}` }} className="group relative inline-block border-b border-dashed border-[#BA7517]/40 text-[#BA7517] transition-colors hover:text-[#BA7517]/80">
          <span className="absolute inset-0 -m-4 rounded-full opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "radial-gradient(circle, rgba(186,117,23,0.06) 0%, transparent 70%)" }} />
          <span className="relative">Prefer essays? Read Field Notes &rarr;</span>
        </TrackedNextLink>
      </p>
    </div>
  );
}

export default async function LabPostPage(
  { params }: Readonly<{ params: Promise<{ slug: string }> }>
) {
  const { slug } = await params;
  const post = getLabPostBySlug(slug);
  if (!post) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildArticleSchema({ title: post.title, description: post.description, coverImage: post.coverImage, date: post.date }, "lab", slug)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbSchema("Lab", "lab", post.title)) }} />
      <ReadingProgress />
      <PageShell>
      <main id="main" className="relative z-10 mx-auto max-w-4xl 2xl:max-w-[960px] px-6 pt-16 pb-24 sm:pt-24 sm:pb-32">
        <BackLink href="/lab" label="Back to Lab" />

        <article className="mt-8">
          <PostHeader post={post} />
          <div className="space-y-6 text-[15px] leading-[1.8] text-neutral-300 xl:text-[17px] xl:leading-[1.75] 2xl:text-[18px]">
            <MDXRemote source={post.content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [[rehypePrettyCode, rehypePrettyCodeOptions]] } }} />
          </div>
        </article>

        <PostEnding title={post.title} slug={post.slug} />
      </main>
      </PageShell>
</>
  );
}
