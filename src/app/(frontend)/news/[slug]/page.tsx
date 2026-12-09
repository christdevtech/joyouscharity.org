import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Program } from '@/payload-types'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { AnimatedProgressBar } from '@/components/motion/Reveal'
import { RichText } from '@/components/RichText/RichText'
import { SocialShareBar } from '@/components/Icons/SocialShareBar'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getPostBySlug, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { formatCurrency, formatDate, getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [post, { siteSettings }] = await Promise.all([
    getPostBySlug(decodeURIComponent(slug)),
    getSiteGlobals(),
  ])
  if (!post) return { title: 'Story Not Found' }
  return buildSeoMetadata({
    title: post.meta?.title || post.title,
    description: post.meta?.description || post.excerpt,
    path: `/news/${post.slug}`,
    type: 'article',
    publishedTime: post.publishedAt || post.createdAt,
    modifiedTime: post.updatedAt,
    imageCandidates: [post.meta?.image, post.heroImage, siteSettings?.defaultOgImage],
    imageAlt: post.title,
    siteSettings,
  })
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPostBySlug(decodeURIComponent(slug))
  if (!post) notFound()

  const hero = getMediaUrl(post.heroImage)
  const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(/\/$/, '')
  const canonicalUrl = `${siteUrl}/news/${post.slug}`
  const relatedProgram =
    typeof post.relatedProgram === 'object' && post.relatedProgram !== null
      ? (post.relatedProgram as Program)
      : null

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    ...(hero ? { image: [hero.url] } : {}),
    publisher: {
      '@type': 'Organization',
      name: 'Joyous Charity Organization',
    },
  }

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <AnimatedShapeBackdrop theme="geometric-rings" className="py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] hover:underline"
          >
            ← All Field Stories
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/80">
            <span>{formatDate(post.publishedAt || post.createdAt)}</span>
            {Array.isArray(post.categories) &&
              post.categories.map((cat) => {
                if (typeof cat !== 'object' || !cat) return null
                return (
                  <Link
                    key={cat.id}
                    href={`/news?category=${encodeURIComponent(cat.slug || '')}`}
                    className="rounded-full bg-white/15 px-3 py-0.5 text-white hover:bg-[#A20019]"
                  >
                    {cat.title}
                  </Link>
                )
              })}
          </div>

          <h1 className="mt-4 font-display text-3xl leading-tight font-extrabold text-white sm:text-5xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-base leading-relaxed text-white/85">{post.excerpt}</p>
          )}
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {hero && (
          <div className="mb-8 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.alt} className="block max-h-[540px] w-full object-cover" />
          </div>
        )}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
          <SocialShareBar title={post.title} summary={post.excerpt || undefined} url={canonicalUrl} />
        </div>

        {/* Story Body — Inline Image Clusters Automatically Render as Zoom Lightbox Galleries! */}
        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-10">
          <RichText data={post.content} />
        </div>

        {/* Linked Fundraising Campaign Callout */}
        {relatedProgram && (
          <div className="mt-10 rounded-3xl border border-[#A20019]/25 bg-gradient-to-br from-[#FDF2F4] via-white to-[#ECFDF5] p-6 shadow-md sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A20019] px-3 py-1 text-[11px] font-bold uppercase text-white">
              <AppIcon name={relatedProgram.icon || 'hand-heart'} size={13} />
              Support This Cause
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#18141A]">
              {relatedProgram.title}
            </h2>
            <p className="mt-2 text-sm text-[#524B57]">{relatedProgram.summary}</p>
            {Number(relatedProgram.financialTarget || 0) > 0 && (
              <div className="mt-4">
                <div className="mb-1.5 text-xs font-bold text-[#18141A]">
                  {formatCurrency(Number(relatedProgram.amountRaised || 0))} raised of{' '}
                  {formatCurrency(Number(relatedProgram.financialTarget || 0))} goal
                </div>
                <AnimatedProgressBar
                  raised={Number(relatedProgram.amountRaised || 0)}
                  target={Number(relatedProgram.financialTarget || 0)}
                />
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/donate?campaign=${encodeURIComponent(relatedProgram.slug || '')}`}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#A20019] px-6 py-3 text-sm font-bold text-white"
              >
                <AppIcon name="hand-heart" size={16} />
                <span>Donate to This Campaign</span>
              </Link>
              <Link
                href={`/programs/${relatedProgram.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm font-bold text-[#18141A]"
              >
                <span>View Program</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
