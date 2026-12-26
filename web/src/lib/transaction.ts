import type { PayloadRequest } from 'payload'

type Executor = { execute: (query: unknown) => Promise<unknown> }

/** The database connection of the request's open transaction, if there is one. */
export const transactionDB = async (req: PayloadRequest): Promise<Executor | undefined> => {
  const id = await req.transactionID
  return id ? (req.payload.db.sessions?.[id]?.db as unknown as Executor | undefined) : undefined
}
