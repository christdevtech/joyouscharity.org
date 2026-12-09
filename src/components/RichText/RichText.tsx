import React from 'react'
import Link from 'next/link'
import { cn, getMediaUrl } from '@/lib/utils'
import { ClusterGallery } from '@/components/Gallery/ClusterGallery'
import type { GalleryMediaItem } from '@/components/Gallery/LightboxModal'

interface LexicalNode {
  type?: string
  version?: number
  tag?: string
  listType?: 'bullet' | 'number' | 'check'
  text?: string
  format?: number | string
  children?: LexicalNode[]
  fields?: Record<string, unknown>
  value?: unknown
  url?: string
}

const getYoutubeEmbedUrl = (url: string): string | null => {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{6,})/)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null
}

const renderTextNode = (node: LexicalNode, key: number): React.ReactNode => {
  let content: React.ReactNode = node.text ?? ''
  const fmt = typeof node.format === 'number' ? node.format : 0
  if (fmt & 1) content = <strong>{content}</strong>
  if (fmt & 2) content = <em>{content}</em>
  if (fmt & 8) content = <u>{content}</u>
  if (fmt & 4) content = <s>{content}</s>
  if (fmt & 16) {
    content = (
      <code className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-mono text-sm text-[#A20019]">
        {content}
      </code>
    )
  }
  return <React.Fragment key={key}>{content}</React.Fragment>
}

const renderBlockNode = (fields: Record<string, unknown>, key: number): React.ReactNode => {
  const blockType = String(fields.blockType || '')

  if (blockType === 'inlineGallery') {
    const rawImages = Array.isArray(fields.images) ? fields.images : []
    const items: GalleryMediaItem[] = []
    rawImages.forEach((entry, i) => {
      const row = entry as { id?: string; image?: unknown; caption?: string }
      const media = getMediaUrl(row.image)
      if (media) {
        items.push({
          id: row.id || `gallery-${key}-${i}`,
          url: media.url,
          alt: media.alt,
          caption: row.caption || undefined,
          isVideo: media.mimeType?.startsWith('video/'),
        })
      }
    })
    if (items.length === 0) return null
    return (
      <ClusterGallery
        key={key}
        title={fields.title ? String(fields.title) : undefined}
        layout={(fields.layout as 'mosaic' | 'grid-2' | 'grid-3' | 'masonry') || 'mosaic'}
        items={items}
      />
    )
  }

  if (blockType === 'inlineVideo') {
    const source = String(fields.source || 'upload')
    const caption = fields.caption ? String(fields.caption) : undefined
    if (source === 'youtube' && fields.videoUrl) {
      const embed = getYoutubeEmbedUrl(String(fields.videoUrl))
      if (!embed) return null
      return (
        <figure key={key} className="my-8 overflow-hidden rounded-2xl border border-neutral-200 bg-black shadow-lg">
          <div className="aspect-video w-full">
            <iframe
              src={embed}
              title={caption || 'Joyous Charity Video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
          {caption && (
            <figcaption className="bg-white px-4 py-2.5 text-center text-xs text-neutral-600">
              {caption}
            </figcaption>
          )}
        </figure>
      )
    }
    const video = getMediaUrl(fields.videoFile)
    if (!video) return null
    return (
      <figure key={key} className="my-8 overflow-hidden rounded-2xl border border-neutral-200 bg-black shadow-lg">
        <video src={video.url} controls playsInline preload="metadata" className="max-h-[520px] w-full" />
        {caption && (
          <figcaption className="bg-white px-4 py-2.5 text-center text-xs text-neutral-600">
            {caption}
          </figcaption>
        )}
      </figure>
    )
  }

  if (blockType === 'inlineCallout') {
    const tone = String(fields.tone || 'merlot')
    const styles =
      tone === 'green'
        ? 'border-[#0E7C4B] bg-[#ECFDF5] text-[#064E3B]'
        : tone === 'gold'
          ? 'border-[#D99B26] bg-[#FFFBEB] text-[#78350F]'
          : 'border-[#A20019] bg-[#FDF2F4] text-[#5C000E]'

    return (
      <div key={key} className={cn('my-6 rounded-2xl border-l-4 p-5 shadow-xs', styles)}>
        {Boolean(fields.title) && (
          <div className="mb-1.5 font-display text-base font-bold">{String(fields.title)}</div>
        )}
        <p className="m-0 text-sm leading-relaxed whitespace-pre-line">{String(fields.body || '')}</p>
      </div>
    )
  }

  return null
}

const renderNodes = (nodes?: LexicalNode[]): React.ReactNode => {
  if (!Array.isArray(nodes)) return null

  return nodes.map((node, idx) => {
    switch (node.type) {
      case 'text':
        return renderTextNode(node, idx)
      case 'linebreak':
        return <br key={idx} />
      case 'paragraph':
        return <p key={idx}>{renderNodes(node.children)}</p>
      case 'heading': {
        const tag = node.tag || 'h2'
        if (tag === 'h1') return <h1 key={idx}>{renderNodes(node.children)}</h1>
        if (tag === 'h3') return <h3 key={idx}>{renderNodes(node.children)}</h3>
        if (tag === 'h4') return <h4 key={idx}>{renderNodes(node.children)}</h4>
        return <h2 key={idx}>{renderNodes(node.children)}</h2>
      }
      case 'list':
        return node.listType === 'number' ? (
          <ol key={idx}>{renderNodes(node.children)}</ol>
        ) : (
          <ul key={idx}>{renderNodes(node.children)}</ul>
        )
      case 'listitem':
        return <li key={idx}>{renderNodes(node.children)}</li>
      case 'quote':
        return (
          <blockquote
            key={idx}
            className="border-l-4 border-[#A20019] bg-[#FAF8F5] py-3 pr-4 pl-5 italic text-[#18141A]"
          >
            {renderNodes(node.children)}
          </blockquote>
        )
      case 'horizontalrule':
        return <hr key={idx} className="my-8 border-neutral-200" />
      case 'link':
      case 'autolink': {
        const url = String((node.fields?.url as string) || node.url || '#')
        const isExternal = /^https?:\/\//i.test(url)
        if (isExternal) {
          return (
            <a
              key={idx}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#A20019] underline decoration-[#A20019]/40 underline-offset-4 hover:decoration-[#A20019]"
            >
              {renderNodes(node.children)}
            </a>
          )
        }
        return (
          <Link
            key={idx}
            href={url}
            className="font-semibold text-[#A20019] underline decoration-[#A20019]/40 underline-offset-4 hover:decoration-[#A20019]"
          >
            {renderNodes(node.children)}
          </Link>
        )
      }
      case 'upload': {
        const media = getMediaUrl(node.value)
        if (!media) return null
        return (
          <ClusterGallery
            key={idx}
            items={[
              {
                id: `upload-${idx}`,
                url: media.url,
                alt: media.alt,
                isVideo: media.mimeType?.startsWith('video/'),
              },
            ]}
          />
        )
      }
      case 'block':
        return node.fields ? renderBlockNode(node.fields, idx) : null
      default:
        return node.children ? (
          <React.Fragment key={idx}>{renderNodes(node.children)}</React.Fragment>
        ) : null
    }
  })
}

/** Universal Lexical RichText renderer with automatic Zoom Lightbox Gallery & Video support */
export const RichText: React.FC<{
  data?: unknown
  className?: string
}> = ({ data, className }) => {
  if (!data || typeof data !== 'object') return null
  const root = (data as { root?: { children?: LexicalNode[] } }).root
  if (!root?.children || root.children.length === 0) return null

  return (
    <div
      className={cn(
        'prose prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-[#18141A] prose-p:leading-relaxed prose-p:text-[#443E49] prose-strong:text-[#18141A] prose-li:text-[#443E49]',
        className,
      )}
    >
      {renderNodes(root.children)}
    </div>
  )
}

export default RichText
