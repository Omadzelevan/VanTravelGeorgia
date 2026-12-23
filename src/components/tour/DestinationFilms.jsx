import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { destinations, smallPhoto } from '../../data/destinations';
import '../../styles/films.css';

function youtubeId(url) {
  try {
    const { hostname, pathname, searchParams } = new URL(url);
    const id = hostname === 'youtu.be' ? pathname.slice(1)
      : ['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(hostname) && pathname === '/watch'
        ? searchParams.get('v') : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function Film({ videoUrl, poster, title }) {
  const { language, t } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(videoUrl);
  const ka = language === 'ge';
  const label = language === 'ar' ? 'تشغيل الفيديو' : ka ? 'ვიდეოს დაკვრა' : 'Play video';
  if (!id) return <a href={videoUrl} target="_blank" rel="noreferrer">{t.tours.detail.watchVideo}</a>;
  return <div className="film">
    {playing ? <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
      allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      : <button className="film-cover" onClick={() => setPlaying(true)} aria-label={`${label} · ${title} · YouTube`}>
        <img loading="lazy" src={poster} alt="" />
        <span aria-hidden="true">▶</span>
        <strong>{title}</strong>
      </button>}
    <a href={videoUrl} target="_blank" rel="noreferrer">{language === 'ar' ? 'مشاهدة على يوتيوب' : ka ? 'ნახვა YouTube-ზე' : 'Watch on YouTube'} ↗</a>
  </div>;
}

export default function DestinationFilms() {
  const { language } = useLanguage();
  const [current, setCurrent] = useState(destinations[3]);
  const ka = language === 'ge';
  const name = place => language === 'ar' ? place.ar : ka ? place.ge : place.name;
  return <section className="films" aria-labelledby="films-title">
    <h2 id="films-title">{language === 'ar' ? 'جورجيا بالفيديو' : ka ? 'საქართველო ვიდეოებში' : 'Georgia on film'}</h2>
    <div className="film-layout">
      <Film key={current.videoUrl} title={name(current)} poster={current.gallery[0]} videoUrl={current.videoUrl} />
      <div className="film-list">
        {destinations.map(place => <button key={place.name} aria-pressed={current === place} onClick={() => setCurrent(place)}>
          <img loading="lazy" src={smallPhoto(place.gallery[0])} alt="" />
          {name(place)}
          <span aria-hidden="true">{current === place ? '●' : '↗'}</span>
        </button>)}
      </div>
    </div>
  </section>;
}
