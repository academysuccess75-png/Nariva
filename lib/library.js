import { supabase } from './supabase';
export async function getFavoriteIds(userId) {
  const { data } = await supabase.from('favorites').select('drama_id').eq('user_id', userId);
  return (data || []).map((r) => r.drama_id);
}
export async function setFavorite(userId, dramaId, on) {
  if (on) return supabase.from('favorites').upsert({ user_id: userId, drama_id: dramaId });
  return supabase.from('favorites').delete().eq('user_id', userId).eq('drama_id', dramaId);
}
export async function getProgress(userId) {
  const { data } = await supabase.from('reading_progress').select('drama_id,episode_id,scroll_percent,updated_at').eq('user_id', userId);
  return data || [];
}
export async function saveProgress(userId, dramaId, episodeId, percent) {
  return supabase.from('reading_progress').upsert(
    { user_id: userId, drama_id: dramaId, episode_id: episodeId, scroll_percent: percent, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,drama_id' }
  );
}
