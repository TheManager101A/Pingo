import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type HeroCampaign = {
  id: string;
  image: string;
  imageMobile: string | null;
  title: string | null; titleEn: string | null;
  subtitle: string | null; subtitleEn: string | null;
  description: string | null; descriptionEn: string | null;
  cta1: { text: string | null; textEn: string | null; url: string } | null;
  cta2: { text: string | null; textEn: string | null; url: string } | null;
};

/** Live campaigns only (active and inside their optional start/end window), straight from the database. */
export async function getHeroCampaigns(): Promise<HeroCampaign[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const now = new Date().toISOString();
  const { data } = await db
    .from("hero_campaigns")
    .select("*")
    .eq("active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order("sort")
    .order("created_at");
  return (data ?? []).map((r) => ({
    id: r.id,
    image: r.image_url,
    imageMobile: r.image_mobile_url,
    title: r.title_ar, titleEn: r.title_en,
    subtitle: r.subtitle_ar, subtitleEn: r.subtitle_en,
    description: r.description_ar, descriptionEn: r.description_en,
    cta1: r.cta1_url && (r.cta1_text_ar || r.cta1_text_en) ? { text: r.cta1_text_ar, textEn: r.cta1_text_en, url: r.cta1_url } : null,
    cta2: r.cta2_url && (r.cta2_text_ar || r.cta2_text_en) ? { text: r.cta2_text_ar, textEn: r.cta2_text_en, url: r.cta2_url } : null,
  }));
}
