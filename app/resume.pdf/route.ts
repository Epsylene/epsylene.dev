import { renderToBuffer } from '@react-pdf/renderer'
import { getResume, getResumeProjects } from '@/lib/resume'
import { ResumeDocument } from './document'

// Rendered once, at build time
export const dynamic = 'force-static'

export async function GET() {
  const pdf = await renderToBuffer(ResumeDocument({
    resume: getResume(),
    projects: getResumeProjects(),
  }))

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="resume.pdf"',
    },
  })
}
