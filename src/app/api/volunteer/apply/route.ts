import { getPayload } from 'payload'
import config from '@payload-config'
import { VOLUNTEER_AREAS } from '@/collections/VolunteerApplications'
import { verifyTurnstileToken } from '@/utilities/turnstile'

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB strict limit
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const ALLOWED_CV_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

/**
 * Public Volunteer Application Intake (`POST /api/volunteer/apply`).
 *
 * Accepts multipart/form-data with optional Applicant Photo (<=5MB) and CV/Resume (<=5MB),
 * verifies Cloudflare Turnstile, uploads files strictly into the PRIVATE `application-files`
 * collection (R2_PRIVATE bucket), and creates the `volunteer-applications` record which
 * triggers dual branded Confirmation (Applicant) + Notification (Admin) emails.
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    // Honeypot anti-spam trap
    const honeypot = String(formData.get('companyWebsite') || '').trim()
    if (honeypot) {
      return Response.json({ success: true, reference: 'JCO-VOL-OK' }, { status: 200 })
    }

    // Turnstile bot check
    const turnstileToken = String(formData.get('turnstileToken') || '')
    const turnstile = await verifyTurnstileToken(
      turnstileToken,
      request.headers.get('cf-connecting-ip'),
    )
    if (!turnstile.success) {
      return Response.json({ error: turnstile.error || 'Bot verification failed.' }, { status: 400 })
    }

    const fullName = String(formData.get('fullName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const phone = String(formData.get('phone') || '').trim()
    const country = String(formData.get('country') || '').trim()
    const address = String(formData.get('address') || '').trim()
    const volunteerArea = String(formData.get('volunteerArea') || '').trim()
    const motivation = String(formData.get('motivation') || '').trim()
    const highestQualification = String(formData.get('highestQualification') || '').trim()
    const sex = String(formData.get('sex') || '').trim()
    const maritalStatus = String(formData.get('maritalStatus') || '').trim()
    const ageRaw = Number(formData.get('age') || 0)
    const hasPriorNgoExperience = formData.get('hasPriorNgoExperience') === 'true'
    const previousNgoName = String(formData.get('previousNgoName') || '').trim()
    const previousNgoRole = String(formData.get('previousNgoRole') || '').trim()
    const statementOnJoyousCharity = String(formData.get('statementOnJoyousCharity') || '').trim()
    const isLeaderElsewhere = formData.get('isLeaderElsewhere') === 'true'
    const referralSource = String(formData.get('referralSource') || '').trim()
    const agreedToRules = formData.get('agreedToRules') === 'true'

    if (!fullName || !email || !phone || !country || !volunteerArea || !motivation) {
      return Response.json({ error: 'Please complete all required fields.' }, { status: 400 })
    }
    if (!agreedToRules) {
      return Response.json(
        { error: 'Please confirm agreement to respect Joyous Charity guidelines.' },
        { status: 400 },
      )
    }
    if (!(VOLUNTEER_AREAS as readonly string[]).includes(volunteerArea)) {
      return Response.json({ error: 'Please select a valid volunteer area.' }, { status: 400 })
    }

    const payload = await getPayload({ config })

    let photoFileId: number | undefined
    let cvFileId: number | undefined

    const photoEntry = formData.get('photo')
    if (photoEntry instanceof File && photoEntry.size > 0) {
      if (photoEntry.size > MAX_FILE_BYTES) {
        return Response.json({ error: 'Applicant photo must be 5 MB or smaller.' }, { status: 400 })
      }
      if (!ALLOWED_PHOTO_TYPES.has(photoEntry.type)) {
        return Response.json(
          { error: 'Applicant photo must be a JPG, PNG, or WebP image.' },
          { status: 400 },
        )
      }
      const buffer = Buffer.from(await photoEntry.arrayBuffer())
      const uploadedPhoto = await payload.create({
        collection: 'application-files',
        data: {
          applicantLabel: `${fullName} — Photo`,
          fileKind: 'photo',
        },
        file: {
          data: buffer,
          mimetype: photoEntry.type,
          name: photoEntry.name.replace(/[^a-zA-Z0-9._-]/g, '_'),
          size: photoEntry.size,
        },
      })
      photoFileId = uploadedPhoto.id
    }

    const cvEntry = formData.get('cv')
    if (cvEntry instanceof File && cvEntry.size > 0) {
      if (cvEntry.size > MAX_FILE_BYTES) {
        return Response.json({ error: 'CV / Resume must be 5 MB or smaller.' }, { status: 400 })
      }
      if (!ALLOWED_CV_TYPES.has(cvEntry.type)) {
        return Response.json(
          { error: 'CV / Resume must be a PDF, DOC, or DOCX file.' },
          { status: 400 },
        )
      }
      const buffer = Buffer.from(await cvEntry.arrayBuffer())
      const uploadedCv = await payload.create({
        collection: 'application-files',
        data: {
          applicantLabel: `${fullName} — CV`,
          fileKind: 'cv',
        },
        file: {
          data: buffer,
          mimetype: cvEntry.type,
          name: cvEntry.name.replace(/[^a-zA-Z0-9._-]/g, '_'),
          size: cvEntry.size,
        },
      })
      cvFileId = uploadedCv.id
    }

    const application = await payload.create({
      collection: 'volunteer-applications',
      data: {
        reviewStatus: 'new',
        fullName,
        email,
        phone,
        country,
        ...(address ? { address } : {}),
        ...(ageRaw >= 16 && ageRaw <= 100 ? { age: ageRaw } : {}),
        ...(sex === 'male' || sex === 'female' || sex === 'unspecified' ? { sex } : {}),
        ...(maritalStatus === 'single' ||
        maritalStatus === 'married' ||
        maritalStatus === 'divorced' ||
        maritalStatus === 'widowed'
          ? { maritalStatus }
          : {}),
        ...(highestQualification ? { highestQualification } : {}),
        volunteerArea: volunteerArea as (typeof VOLUNTEER_AREAS)[number],
        motivation,
        hasPriorNgoExperience,
        ...(previousNgoName ? { previousNgoName } : {}),
        ...(previousNgoRole ? { previousNgoRole } : {}),
        ...(statementOnJoyousCharity ? { statementOnJoyousCharity } : {}),
        isLeaderElsewhere,
        ...(referralSource ? { referralSource } : {}),
        agreedToRules: true,
        ...(photoFileId ? { photoFile: photoFileId } : {}),
        ...(cvFileId ? { cvFile: cvFileId } : {}),
      },
    })

    return Response.json(
      {
        success: true,
        reference: `JCO-VOL-${application.id}`,
      },
      { status: 201 },
    )
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unable to submit your volunteer application right now. Please try again.',
      },
      { status: 500 },
    )
  }
}
