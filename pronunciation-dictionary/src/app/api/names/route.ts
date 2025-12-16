import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get('search')

  let query = supabase
    .from('names')
    .select('*')
    .order('created_at', { ascending: false })

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const body = await request.json()

  const { name, phonetic_spelling, audio_url, icon_url, submitted_by } = body

  if (!name || !audio_url) {
    return NextResponse.json(
      { error: 'Name and audio_url are required' },
      { status: 400 }
    )
  }

  const { data, error } = await supabase
    .from('names')
    .insert({
      name,
      phonetic_spelling: phonetic_spelling || null,
      audio_url,
      icon_url: icon_url || null,
      submitted_by: submitted_by || null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
