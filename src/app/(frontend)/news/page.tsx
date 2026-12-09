import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Category } from '@/payload-types'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getNewsCategories, getPosts } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { cn, formatDate, getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'News & Field Stories',
  description:
    'Read field updates, outreach stories, scholarship drives, orphanage visits, and community impact reports from Joyous Charity Organization in Cameroon.',
  path: '/news',
})

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>
}) {
  const params = await searchParams
  const activeCategory = params.category || ''
  const currentPage = Math.max(1, Number(params.page || '1') || 1)

  const [postsRes, categories] = await Promise.all([
    getPosts({
      categorySlug: activeCategory || undefined,
      page: currentPage,
      limit: 9,
    }),
    getNewsCategories(),
  ])

  const { docs: posts, totalPages, hasPrevPage, hasNextPage } = postsRes

  return (
    <div>
      <AnimatedShapeBackdrop theme="emerald-waves" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="megaphone" size={14} />
              Field Stories &amp; Impact Updates
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              News &amp; Stories From Our Communities
            </h1>
            <p className="mt-4 text-base text-white/85">
              Every story captures real lives touched across Buea, Limbe, Mutengene, Kompina, and
              beyond—complete with interactive zoomable photo galleries.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Category Filter Pills */}
        <div className="mb-10 flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-6">
          <Link
            href="/news"
            className={cn(
              'rounded-full px-4 py-2 text-xs font-bold transition',
              !activeCategory
                ? 'bg-[#A20019] text-white shadow'
                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
            )}
          >
            All Stories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/news?category=${encodeURIComponent(cat.slug || '')}`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                activeCategory === cat.slug
                  ? 'bg-[#A20019] text-white shadow'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
              )}
            >
              {cat.icon && <AppIcon name={cat.icon} size={13} />}
              <span>{cat.title}</span>
            </Link>
          ))}
        </div>

        {posts.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#18141A]">No stories found here yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, idx) => {
              const hero = getMediaUrl(post.heroImage)
              const cats = Array.isArray(post.categories)
                ? post.categories.filter(
                    (c): c is Category => typeof c === 'object' && c !== null,
                  )
                : []
              return (
                <Reveal key={post.id} delay={(idx % 3) * 0.06}>
                  <Link
                    href={`/news/${post.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#A20019]/30 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                      {hero ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={hero.url}
                          alt={hero.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#FDF2F4] text-[#A20019]">
                          <AppIcon name="camera" size={38} />
                        </div>
                      )}
                      {cats[0] && (
                        <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                          {cats[0].title}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="text-xs font-semibold text-[#0E7C4B]">
                        {formatDate(post.publishedAt || post.createdAt)}
                      </div>
                      <h2 className="mt-2 line-clamp-2 font-display text-lg font-extrabold text-[#18141A] group-hover:text-[#A20019]">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm text-[#524B57]">{post.excerpt}</p>
                      )}
                      <span className="mt-auto pt-4 text-xs font-bold text-[#A20019]">
                        Read Story &amp; Gallery →
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            {hasPrevPage && (
              <Link
                href={`/news?${new URLSearchParams({ ...(activeCategory ? { category: activeCategory } : {}), page: String(currentPage - 1) }).toString()}`}
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-[#18141A] hover:border-[#A20019]"
              >
                ← Previous
              </Link>
            )}
            <span className="rounded-full bg-[#FAF8F5] px-4 py-2 text-xs font-bold text-neutral-600">
              Page {currentPage} of {totalPages}
            </span>
            {hasNextPage && (
              <Link
                href={`/news?${new URLSearchParams({ ...(activeCategory ? { category: activeCategory } : {}), page: String(currentPage + 1) }).toString()}`}
                className="rounded-full bg-[#A20019] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7A0013]"
              >
                Next →
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
