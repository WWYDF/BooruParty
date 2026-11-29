'use client';

import { Posts } from "@/core/types/posts";
import { ChatsIcon, HeartIcon, ImagesIcon, SparkleIcon, ThumbsUpIcon, VideoCameraIcon } from "@phosphor-icons/react";
import Link from "next/link";

interface PostCardProps {
  post: Posts;
  viewMode: 'GRID' | 'COLLAGE';
  selectionMode?: boolean;
  isSelected?: boolean;
  toggleSelect?: (postId: number, e: React.MouseEvent) => void;
}

// Compact on phones so a fully-loaded card (type + 4 stats) still fits; full size from sm up
const PILL = 'flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-2xs sm:gap-1 sm:px-2 sm:py-1 sm:text-xs';
const ICON = 'size-3 sm:size-4';

export default function PostCard({ post, viewMode, selectionMode, isSelected, toggleSelect }: PostCardProps) {
  return (
    <Link
      href={selectionMode ? "#" : `/post/${post.id}`}
      onClick={(e) => {
        sessionStorage.setItem("scrollY", window.scrollY.toString());
        if (selectionMode) {
          e.preventDefault();
          toggleSelect?.(post.id, e);
        }
      }}
      className="block group relative"
      prefetch={false}
    >
      {/* Mass Editing */}
      {selectionMode && (
        <div className="absolute top-2 right-2 z-20">
          <div
            className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center cursor-pointer transition ${
              isSelected
                ? "bg-green-600 border-green-400"
                : "bg-zinc-800 border-zinc-600"
            }`}
          >
            {isSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
          </div>
        </div>
      )}

      <div className="rounded-xl bg-secondary overflow-hidden relative transform transition duration-200 md:hover:-translate-y-1.5 hover:shadow-lg hover:shadow-black/30">
        {viewMode === 'GRID' ? (
          <div className="aspect-square">
            <picture>
              <source srcSet={post.thumbnails.large} media="(min-width: 1280px)" />
              <source srcSet={post.thumbnails.med} media="(min-width: 768px)" />
              <img
                srcSet={post.thumbnails.small}
                alt={post.id.toString()}
                className="w-full h-full object-cover"
              />
            </picture>
          </div>
        ) : (
          <picture>
            <source srcSet={post.thumbnails.large} media="(min-width: 1280px)" />
            <source srcSet={post.thumbnails.med} media="(min-width: 768px)" />
            <img
              srcSet={post.thumbnails.small}
              alt={post.id.toString()}
              className="w-full object-cover"
            />
          </picture>
        )}

        {/* Overlay bar: type badge pinned left, stats on the right wrap upward (wrap-reverse) instead of colliding */}
        <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-1 sm:inset-x-2 sm:bottom-2 sm:gap-2">
          {post.type === 'VIDEO' || post.type === 'ANIMATED' ? (
            <div className={`${PILL} bg-secondary-border`}>
              {post.type === 'VIDEO' ? <VideoCameraIcon className={ICON} /> : <ImagesIcon className={ICON} />}
            </div>
          ) : <span />}

          <div className="flex min-w-0 flex-wrap-reverse justify-end gap-1 sm:gap-1.5">
            {post.commentCount > 0 && (
              <div className={`${PILL} bg-secondary-border/70`}>
                <ChatsIcon className={`${ICON} text-yellow-500`} weight="bold" />
                <span>{post.commentCount}</span>
              </div>
            )}

            {post.score > 0 && (
              <div className={`${PILL} bg-secondary-border/70`}>
                <ThumbsUpIcon className={`${ICON} text-green-500`} weight={post.viewer?.vote == 1 ? 'fill' : 'bold'} />
                <span>{post.score}</span>
              </div>
            )}

            {post.favoriteCount > 0 && (
              <div className={`${PILL} bg-secondary-border/70`}>
                <HeartIcon className={`${ICON} text-red-500`} weight={post.viewer?.favorited ? 'fill' : 'bold'} />
                <span>{post.favoriteCount}</span>
              </div>
            )}

            {post.boostCount > 0 && (
              <div className={`${PILL} bg-secondary-border/70`}>
                <SparkleIcon className={`${ICON} text-cyan-500`} weight="bold" />
                <span>{post.boostCount}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
