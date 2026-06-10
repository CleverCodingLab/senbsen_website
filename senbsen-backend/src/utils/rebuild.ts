import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const FRONTEND_ROOT = path.resolve(__dirname, '../../../senbsen-frontend');
const FRONTEND_DIST_DIR = path.join(FRONTEND_ROOT, 'dist');
const SCRIPT_PATH = path.join(FRONTEND_ROOT, 'scripts/prerender-single.mjs');

/**
 * Delete a static route directory in dist folder to prevent stale cache/pages
 */
export function deleteStaticRoute(route: string): void {
  const targetDir = path.join(FRONTEND_DIST_DIR, route.replace(/^\/+/, ''));
  if (fs.existsSync(targetDir)) {
    try {
      fs.rmSync(targetDir, { recursive: true, force: true });
      console.log(`[rebuild] Deleted static directory: ${targetDir}`);
    } catch (err: any) {
      console.error(`[rebuild] Error deleting directory ${targetDir}:`, err.message);
    }
  }
}

/**
 * Trigger Playwright single page prerender rebuild in the background
 */
export function triggerRebuild(routes: string[]): void {
  for (const route of routes) {
    console.log(`[rebuild] Triggering background prerender for: ${route}`);
    exec(`node "${SCRIPT_PATH}" "${route}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`[rebuild] Error rebuilding ${route}:`, error.message);
        return;
      }
      console.log(`[rebuild] Successfully rebuilt ${route}`);
    });
  }
}
