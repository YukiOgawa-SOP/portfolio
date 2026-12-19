import Image from "next/image";

function getYouTubeId(url: string): string | null {
  const m =
    url.match(/youtube\.com\/watch\?v=([^&]+)/) ??
    url.match(/youtu\.be\/([^?]+)/) ??
    url.match(/youtube\.com\/shorts\/([^?]+)/);
  return m ? m[1] : null;
}

function getVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(\d+)/);
  return m ? m[1] : null;
}

function getInstagramPath(url: string): string | null {
  const m = url.match(/instagram\.com\/(reel|p|tv)\/([^/?]+)/);
  return m ? `${m[1]}/${m[2]}` : null;
}

export function parseDescription(text: string): React.ReactNode[] {
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) result.push(text.slice(lastIndex, match.index));
    const href = match[2] ?? match[3];
    const label = match[1] ?? match[3];
    result.push(
      <a
        key={match.index}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-purple-400 hover:text-purple-300 underline underline-offset-2 transition-colors break-all"
      >
        {label}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) result.push(text.slice(lastIndex));
  return result;
}

export function MediaItem({ url, label }: { url: string; label?: string | null }) {
  const youtubeId = getYouTubeId(url);
  const vimeoId = !youtubeId ? getVimeoId(url) : null;
  const instagramPath = !youtubeId && !vimeoId ? getInstagramPath(url) : null;
  const isVideoFile =
    !youtubeId && !vimeoId && !instagramPath && /\.(mp4|webm|mov)$/i.test(url);

  let embed: React.ReactNode;
  if (youtubeId) {
    embed = (
      <div className="aspect-video w-full">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}`}
          className="w-full h-full rounded-lg"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  } else if (vimeoId) {
    embed = (
      <div className="aspect-video w-full">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&muted=1`}
          className="w-full h-full rounded-lg"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  } else if (instagramPath) {
    embed = (
      <div className="aspect-[9/16] w-full max-w-sm mx-auto">
        <iframe
          src={`https://www.instagram.com/${instagramPath}/embed`}
          className="w-full h-full rounded-lg"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      </div>
    );
  } else if (isVideoFile) {
    embed = <video src={url} controls className="w-full rounded-lg" />;
  } else {
    embed = (
      <div className="relative aspect-video w-full">
        <Image
          src={url}
          alt=""
          fill
          className="object-cover rounded-lg"
          sizes="(max-width: 768px) 100vw, 672px"
        />
      </div>
    );
  }

  return (
    <div>
      {label && (
        <p className="text-xs tracking-widest text-[#888] uppercase mb-2">{label}</p>
      )}
      {embed}
    </div>
  );
}

export function MediaGallery({ media }: { media: { url: string; label: string | null }[] }) {
  if (media.length === 0) return null;
  return (
    <div className="space-y-4">
      <MediaItem url={media[0].url} label={media[0].label} />
      {media.length > 1 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {media.slice(1).map((m, i) => (
            <a
              key={m.url}
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 underline underline-offset-2"
            >
              {m.label ?? `映像${i + 2}`}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
