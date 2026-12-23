import type { Router } from 'vitepress';

/**
 * Keep the server-rendered page when its script can't be loaded on the first visit.
 *
 * Every deploy replaces the hashed page scripts, so a browser or crawler that still has the previous HTML can ask
 * for a script that no longer exists. VitePress then swaps the whole page for its 404 page, and Google indexed the
 * home page as "404 | SaaS Laravel" that way. The HTML already holds the full page, so leave it as it is: links are
 * plain anchors and load the next page normally.
 */
export function keepServerPage(router: Router): void {
  // The real 404.html is allowed to start as a 404.
  if (typeof document === 'undefined' || document.title.startsWith('404')) {
    return;
  }

  const previous = router.onAfterRouteChange;

  router.onAfterRouteChange = async (to) => {
    router.onAfterRouteChange = previous;

    if (router.route.data.isNotFound) {
      // VitePress mounts the app after this hook. A promise that never settles stops it from replacing the page.
      await new Promise<never>(() => {});
    }

    await previous?.(to);
  };
}
