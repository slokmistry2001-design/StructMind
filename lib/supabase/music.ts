import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Song {
  id: string
  name: string
  artist: string | null
  type: string | null
  mood: string | null
  link: string | null
  created_at: string
}

export interface MusicStats {
  totalSongs: number
  uniqueArtists: number
  topMood: string | null
  songsThisWeek: number
}

export interface MoodGroup {
  mood: string
  count: number
}

export interface ArtistGroup {
  artist: string
  count: number
  songs: Song[]
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getMusicStats(userId: string): Promise<MusicStats> {
  const supabase = await createClient()

  const [{ data: all }, { data: weekly }] = await Promise.all([
    supabase.from('songs').select('artist, mood').eq('user_id', userId),
    supabase.from('songs').select('id').eq('user_id', userId).gte('created_at', startOfWeek()),
  ])

  const songs = all ?? []
  const uniqueArtists = new Set(songs.map(s => s.artist).filter(Boolean)).size

  const moodCounts: Record<string, number> = {}
  for (const s of songs) {
    if (s.mood) moodCounts[s.mood] = (moodCounts[s.mood] ?? 0) + 1
  }
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return {
    totalSongs: songs.length,
    uniqueArtists,
    topMood,
    songsThisWeek: weekly?.length ?? 0,
  }
}

export async function getSongs(userId: string): Promise<Song[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('songs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)
  return (data ?? []) as Song[]
}

export function groupByArtist(songs: Song[]): ArtistGroup[] {
  const map: Record<string, Song[]> = {}
  for (const song of songs) {
    const key = song.artist ?? 'Unknown Artist'
    if (!map[key]) map[key] = []
    map[key].push(song)
  }
  return Object.entries(map)
    .map(([artist, songs]) => ({ artist, count: songs.length, songs }))
    .sort((a, b) => b.count - a.count)
}

export function getMoodBreakdown(songs: Song[]): MoodGroup[] {
  const map: Record<string, number> = {}
  for (const song of songs) {
    if (song.mood) map[song.mood] = (map[song.mood] ?? 0) + 1
  }
  return Object.entries(map)
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count)
}
