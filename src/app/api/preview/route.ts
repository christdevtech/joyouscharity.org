import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || '/'
  const previewSecret = searchParams.get('previewSecret')

  if (process.env.PREVIEW_SECRET && previewSecret !== process.env.PREVIEW_SECRET) {
    return new Response('Invalid preview secret', { status: 403 })
  }

  if (!path.startsWith('/')) {
    return new Response('Preview path must be relative', { status: 400 })
  }

  const draft = await draftMode()
  draft.enable()
  redirect(path)
}
