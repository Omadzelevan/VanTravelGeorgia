export const destinations = [
  { name: 'Kazbegi', ar: 'كازبيغي', ge: 'ყაზბეგი', video: 'Lff7Hm7x1pU', photos: ['gergeti', 'stepantsminda', 'ananuri'] },
  { name: 'Kakheti', ar: 'كاخيتي', ge: 'კახეთი', video: '89SS_gs66KI', photos: ['vineyard', 'sighnaghi', 'tsinandali'] },
  { name: 'Batumi', ar: 'باتومي', ge: 'ბათუმი', video: 'BKx7-KjSjA4', photos: ['batumi', 'ali-nino', 'batumi-dusk'] },
  { name: 'Ushguli', ar: 'أوشغولي', ge: 'უშგული', video: 'hqVaMXfaovk', photos: ['ushguli', 'towers', 'svaneti'] },
  { name: 'Tbilisi', ar: 'تبليسي', ge: 'თბილისი', video: 'LqCfRNuVpYQ', photos: ['tbilisi', 'narikala', 'old-town'] },
].map(({ photos, video, ...place }) => ({
  ...place,
  gallery: photos.map(photo => `/images/places/${photo}.webp`),
  videoUrl: `https://www.youtube.com/watch?v=${video}`,
}));

export function tourMedia(name) {
  const { gallery, videoUrl } = destinations.find(place => place.name === name);
  return { image: gallery[0], gallery, videoUrl };
}

export function smallPhoto(url) {
  return url?.startsWith('/images/places/') ? url.replace(/\.webp$/, '-640.webp') : url;
}
