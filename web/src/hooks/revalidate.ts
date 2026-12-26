import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/**
 * Content appears in several places (homepage, lists, service pages, sitemap), so every public
 * page is marked for a refresh. Pages rebuild one by one, when someone next visits them.
 */
const refresh = (req: PayloadRequest) => {
  if (req.query?.autosave === 'true' || req.context.skipRefresh) return
  try {
    revalidatePath('/', 'layout')
    revalidatePath('/sitemap.xml')
  } catch (err) {
    // Scripts run outside Next.js and have no page cache to refresh.
    req.payload.logger.warn({ err }, 'Pages were not refreshed')
  }
}

export const refreshAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  refresh(req)
  return doc
}

export const refreshAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  refresh(req)
  return doc
}

export const refreshGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  refresh(req)
  return doc
}

export const refreshHooks = { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] }
