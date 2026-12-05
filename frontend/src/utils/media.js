export const FALLBACK_POSTER = '/posters/ramayana-part-1.jpg';

export const FALLBACK_BANNER = '/posters/ramayana-part-1.jpg';

export const formatDuration = (mins) => {
  const total = Number(mins) || 0;
  if (total <= 0) return '2h 30m';
  const hrs = Math.floor(total / 60);
  const rem = total % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
};

export const getEmbedTrailerUrl = (url) => {
  if (!url) return 'https://www.youtube.com/embed/d9MyW72ELq0';
  if (url.includes('/embed/')) return url;
  const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return url;
};
