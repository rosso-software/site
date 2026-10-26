import { StrictMode, type ReactNode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import { markMotionReady } from '@/lib/animation/motionGate'

/**
 * Mounts a page into `#root`. Built pages arrive prerendered and are
 * hydrated; in dev the container is empty and React renders from scratch.
 */
export function mountPage(page: ReactNode): void {
  const container = document.getElementById('root')
  if (!container) throw new Error('#root not found')

  // Disarms the motion gate's safety timeout (index.html): the app is running.
  markMotionReady()

  const app = <StrictMode>{page}</StrictMode>
  if (container.hasChildNodes()) hydrateRoot(container, app)
  else createRoot(container).render(app)
}
