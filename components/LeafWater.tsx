'use client';

import { useEffect } from 'react';

// A heading cut out of a leaf, with one sheet of water over the words and the photo.
export default function LeafWater() {
  useEffect(() => {
    const w = window as unknown as { startLeaf?: () => void };
    if (w.startLeaf) { w.startLeaf(); return; }
    const s = document.createElement('script');
    s.src = '/motion/leaf.js';
    document.body.appendChild(s);
  }, []);
  return (
    <div className="leafwater relative">
      <h2>Chlorophyll is what makes leaves green.</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/photos/leaf.jpg" width={2048} height={1162} alt="Sunlight glowing through a green leaf, showing its fine veins" loading="lazy" className="soft w-full object-cover" />
      <canvas data-photo="/photos/leaf.jpg" aria-hidden="true" />
    </div>
  );
}
