'use client';
import { useEffect, useRef, useState } from 'react';

/** Un iframe que solo existe cerca de la pantalla: la galería tiene uno por componente, y cada uno es una app entera */
export function LazyFrame({ title, src, className }: { title: string; src: string; className: string }) {
    const box = useRef<HTMLDivElement>(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '300px' });
        observer.observe(box.current!);
        return () => observer.disconnect();
    }, []);
    return <div ref={box} className={className}>{near && <iframe title={title} src={src} className="h-full w-full" />}</div>;
}
