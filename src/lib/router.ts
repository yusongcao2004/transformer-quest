import { useEffect, useState } from 'react';
import type { LevelId } from '../types';

export type Route = { page: 'home' } | { page: 'lesson'; id: LevelId };

export function parseHash(hash: string): Route {
  const match = /^#\/lesson\/([0-7])$/.exec(hash);
  return match ? { page: 'lesson', id: Number(match[1]) as LevelId } : { page: 'home' };
}

export function hrefFor(route: Route) {
  return route.page === 'lesson' ? `#/lesson/${route.id}` : '#/';
}

export function navigate(route: Route) {
  window.location.hash = hrefFor(route);
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
