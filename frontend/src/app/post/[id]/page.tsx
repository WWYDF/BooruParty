import { Metadata } from "next";
import PostView from "@/components/Posts/Individual/PostView";
import { PostEmbed } from "@/core/types/posts";
import { API_Endpoint } from "@/core/api";
import { SAFETY_STYLES } from "@/core/types/uploads";

// Server-side only so the token never reaches the browser
// The backend uses it to let embeds through when bypassForEmbeds is enabled, even with guest access disabled
async function fetchEmbed(id: string): Promise<PostEmbed | null> {
  const token = process.env.INTERNAL_API_TOKEN;
  try {
    const res = await fetch(`${API_Endpoint}/api/posts/${encodeURIComponent(id)}/embed`, {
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
  const post = await fetchEmbed(id);

  // Missing, hidden, or not allowed (guests off and no bypass): all look the same to a guest
  if (!post) {
    return {
      title: `Post #${id}`,
      description: 'Log in to view this post.',
      openGraph: { images: [{ url: '/i/private.png', width: 500, height: 500 }] },
    };
  }

  const by = post.artists.length ? ` by ${post.artists.slice(0, 3).join(", ")}` : '';

  return {
    title: `Post #${post.id}${by}`,
    description: post.notes,
    openGraph: { images: [{ url: post.thumbnails.large }] },
    other: post.safety ? { 'theme-color': SAFETY_STYLES[post.safety].hex } : undefined, // Embed accent color (Discord's colored strip)
  };
}

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ pool?: string }>;
}) {
  const { id } = await params;
  const pool = (await searchParams)?.pool;

  return <PostView postId={Number(id)} poolId={pool ? Number(pool) : undefined} />;
}
