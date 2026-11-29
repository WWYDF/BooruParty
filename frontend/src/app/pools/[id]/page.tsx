import { Metadata } from "next";
import ClientPoolPage from "@/components/Pools/Individual/ClientPoolPage";
import { PoolEmbed } from "@/core/types/pools";
import { API_Endpoint } from "@/core/api";
import { SAFETY_STYLES } from "@/core/types/uploads";

// Server-side only so the token never reaches the browser
// The backend uses it to let embeds through when bypassForEmbeds is enabled, even with guest access disabled
async function fetchEmbed(id: string): Promise<PoolEmbed | null> {
  const token = process.env.INTERNAL_API_TOKEN;
  try {
    const res = await fetch(`${API_Endpoint}/api/pools/${encodeURIComponent(id)}/embed`, {
      method: 'GET',
      headers: token ? { "x-internal-token": token } : undefined,
      next: { revalidate: 60 },
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const pool = await fetchEmbed(id);

  // Missing, nothing a guest may see, or not allowed (guests off and no bypass): all look the same
  if (!pool) {
    return {
      title: `Pool #${id}`,
      description: 'Log in to view this pool.',
      openGraph: { images: [{ url: '/i/private.png', width: 500, height: 500 }] },
    };
  }

  const years = pool.yearStart
    ? `Years: ${pool.yearStart} - ${pool.yearEnd ?? 'Present'} (${pool.yearEnd ? 'Ended' : 'Ongoing'})`
    : '';

  const description = [
    pool.artist ? `Artist: ${pool.artist}` : '',
    `Pages: ${pool.pageCount}`,
    `Favorites: ${pool.favoriteCount}`,
    years,
  ].filter(Boolean).join('\n');

  return {
    title: pool.artist ? `${pool.name} by ${pool.artist}` : pool.name,
    description,
    openGraph: { images: [{ url: pool.cover.large }] },
    other: pool.safety ? { 'theme-color': SAFETY_STYLES[pool.safety].hex } : undefined, // Embed accent color (Discord's colored strip)
  };
}

export default async function PoolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClientPoolPage poolId={Number(id)} />;
}
