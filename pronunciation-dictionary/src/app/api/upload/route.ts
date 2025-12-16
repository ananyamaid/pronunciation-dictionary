import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const formData = await request.formData()
  const file = formData.get('audio') as File

  if (!file) {
    return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
  }

  const fileExt = 'webm'
  const fileName = `${uuidv4()}.${fileExt}`
  const filePath = `recordings/${fileName}`

  const arrayBuffer = await file.arrayBuffer()
  const buffer = new Uint8Array(arrayBuffer)

  const { error: uploadError } = await supabase.storage
    .from('audioRecordings')
    .upload(filePath, buffer, {
      contentType: file.type || 'audio/webm',
      upsert: false,
    })

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage
    .from('audioRecordings')
    .getPublicUrl(filePath)

  return NextResponse.json({ url: publicUrl })
}
