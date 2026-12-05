import { supabase } from './supabase';
const norm = (d) => ({
  id: d.id, slug: d.slug, title: d.title, tagline: d.tagline, synopsis: d.synopsis,
  author: d.author_name, genres: d.genres || [], status: d.status, cover: d.cover_url || null,
  theme: d.theme && d.theme.length === 3 ? d.theme : ['#1E1035', '#7C3AED', '#EC4899'],
  episodes: (d.episodes || []).filter((e) => e.is_published).sort((a, b) => a.number - b.number)
    .map((e) => ({ id: e.id, n: e.number, title: e.title, readTime: e.read_time })),
});
const SELECT = '*, episodes(id,number,title,read_time,is_published)';
export async function getDramas() {
  const { data, error } = await supabase.from('dramas').select(SELECT).eq('is_published', true).order('created_at', { ascending: true });
  if (error) { console.error(error); return []; }
  return data.map(norm);
}
export async function getDramaBySlug(slug) {
  const { data, error } = await supabase.from('dramas').select(SELECT).eq('slug', slug).eq('is_published', true).maybeSingle();
  if (error || !data) return null;
  return norm(data);
}
export async function getEpisodeContent(episodeId) {
  const { data, error } = await supabase.from('episode_content').select('content').eq('episode_id', episodeId).maybeSingle();
  if (error || !data) return [];
  return data.content || [];
}
