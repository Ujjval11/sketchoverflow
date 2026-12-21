// D1 Database Wrapper — maintains same Prisma-like interface
// All 250+ call sites across the codebase use this interface unchanged

import { getCloudflareContext } from "@opennextjs/cloudflare"

let _db: any = null

export function getDB(d1?: any) {
  if (d1) return d1
  if (_db) return _db
  const ctx = getCloudflareContext()
  _db = (ctx.env as any).DB
  return _db
}

export function setDB(d1: any) {
  _db = d1
  return _db
}

function genId(): string {
  return crypto.randomUUID()
}

function buildWhereParams(where: any): { conditions: string[]; bindings: any[] } {
  const conditions: string[] = []
  const bindings: any[] = []

  for (const [key, value] of Object.entries(where)) {
    if (value === null || value === undefined) continue

    if (typeof value === "object" && !Array.isArray(value)) {
      const op = value as any
      if ("in" in op) {
        const placeholders = op.in.map(() => "?").join(",")
        conditions.push(`"${key}" IN (${placeholders})`)
        bindings.push(...op.in)
      } else if ("gte" in op) {
        conditions.push(`"${key}" >= ?`)
        bindings.push(op.gte)
      } else if ("lte" in op) {
        conditions.push(`"${key}" <= ?`)
        bindings.push(op.lte)
      } else if ("gt" in op) {
        conditions.push(`"${key}" > ?`)
        bindings.push(op.gt)
      } else if ("lt" in op) {
        conditions.push(`"${key}" < ?`)
        bindings.push(op.lt)
      } else if ("not" in op && op.not !== null) {
        conditions.push(`"${key}" != ?`)
        bindings.push(op.not)
      }
    } else {
      conditions.push(`"${key}" = ?`)
      bindings.push(value)
    }
  }

  return { conditions, bindings }
}

function selectColumns(sel?: any): string {
  if (!sel || typeof sel === "string") return sel || "*"
  if (Array.isArray(sel)) return sel.map(s => `"${s}"`).join(",")
  const parts: string[] = []
  for (const [key, val] of Object.entries(sel)) {
    if (val === true) parts.push(`"${key}"`)
    else if (typeof val === "object" && val !== null && "select" in val) {
      parts.push(`"${key}"`)
    }
  }
  return parts.join(",")
}

function orderByClause(orderBy?: any): string {
  if (!orderBy) return ""
  const orders = Array.isArray(orderBy) ? orderBy : [orderBy]
  const parts: string[] = []
  for (const o of orders) {
    for (const [k, dir] of Object.entries(o)) {
      parts.push(`"${k}" ${dir === "asc" ? "ASC" : "DESC"}`)
    }
  }
  return parts.length > 0 ? `ORDER BY ${parts.join(", ")}` : ""
}

async function d1All(db: any, sql: string, bindings: any[] = []): Promise<any[]> {
  const stmt = db.prepare(sql)
  const bound = bindings.length > 0 ? stmt.bind(...bindings) : stmt
  const result = await bound.all()
  return result.results || result || []
}

async function d1Get(db: any, sql: string, bindings: any[] = []): Promise<any> {
  const stmt = db.prepare(sql)
  const bound = bindings.length > 0 ? stmt.bind(...bindings) : stmt
  const result = await bound.first()
  return result || null
}

async function d1Run(db: any, sql: string, bindings: any[] = []): Promise<any> {
  const stmt = db.prepare(sql)
  const bound = bindings.length > 0 ? stmt.bind(...bindings) : stmt
  return await bound.run()
}

export async function sqlAll(sql: string, bindings: any[] = []): Promise<any[]> {
  return await d1All(getDB(), sql, bindings)
}

export async function sqlGet<T = any>(sql: string, bindings: any[] = []): Promise<T | null> {
  return (await d1Get(getDB(), sql, bindings)) as T | null
}

const tableColumnsCache = new Map<string, Promise<Set<string>>>()

async function getTableColumns(db: any, tableName: string): Promise<Set<string>> {
  let pending = tableColumnsCache.get(tableName)
  if (!pending) {
    pending = (async () => {
      const result = await db.prepare(`PRAGMA table_info("${tableName}")`).all()
      const rows = result?.results || result || []
      return new Set(rows.map((r: any) => r.name))
    })()
    tableColumnsCache.set(tableName, pending)
    pending.catch(() => tableColumnsCache.delete(tableName))
  }
  return pending
}

function createModel(tableName: string) {
  return {
    findMany: async (opts: any = {}): Promise<any[]> => {
      const db = getDB()
      const cols = selectColumns(opts.select)
      const { conditions, bindings } = opts.where ? buildWhereParams(opts.where) : { conditions: [], bindings: [] }
      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""
      const order = orderByClause(opts.orderBy)
      const limit = opts.take ? `LIMIT ${opts.take}` : ""
      const offset = opts.skip ? `OFFSET ${opts.skip}` : ""

      const sql = `SELECT ${cols} FROM "${tableName}" ${where} ${order} ${limit} ${offset}`
      return await d1All(db, sql, bindings)
    },

    findUnique: async (opts: { where: any; include?: any; select?: any }): Promise<any> => {
      const db = getDB()
      const cols = selectColumns(opts.select)
      const { conditions, bindings } = buildWhereParams(opts.where)

      const sql = `SELECT ${cols} FROM "${tableName}" WHERE ${conditions.join(" AND ")} LIMIT 1`
      return await d1Get(db, sql, bindings)
    },

    findFirst: async (opts: { where?: any; orderBy?: any; select?: any }): Promise<any> => {
      const db = getDB()
      const cols = selectColumns(opts.select)
      const { conditions, bindings } = opts.where ? buildWhereParams(opts.where) : { conditions: [], bindings: [] }
      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""
      const order = orderByClause(opts.orderBy)

      const sql = `SELECT ${cols} FROM "${tableName}" ${where} ${order} LIMIT 1`
      return await d1Get(db, sql, bindings)
    },

    create: async (opts: { data: any; select?: any }): Promise<any> => {
      const db = getDB()
      const data = { ...opts.data }
      if (!data.id) data.id = genId()
      const now = new Date().toISOString()
      const columns = await getTableColumns(db, tableName)
      if (!data.createdAt && columns.has("createdAt")) data.createdAt = now
      if (!data.updatedAt && columns.has("updatedAt")) data.updatedAt = now

      const keys = Object.keys(data)
      const placeholders = keys.map(() => "?").join(",")
      const values = keys.map(k => data[k])

      const sql = `INSERT INTO "${tableName}" (${keys.map(k => `"${k}"`).join(", ")}) VALUES (${placeholders}) RETURNING *`
      return await d1Get(db, sql, values)
    },

    update: async (opts: { where: any; data: any }): Promise<any> => {
      const db = getDB()
      const setParts: string[] = []
      const setBindings: any[] = []

      for (const [k, v] of Object.entries(opts.data)) {
        const val = v as any
        if (typeof val === "object" && val !== null && "increment" in val) {
          setParts.push(`"${k}" = "${k}" + ?`)
          setBindings.push(val.increment)
        } else if (typeof val === "object" && val !== null && "decrement" in val) {
          setParts.push(`"${k}" = "${k}" - ?`)
          setBindings.push(val.decrement)
        } else {
          setParts.push(`"${k}" = ?`)
          setBindings.push(val)
        }
      }

      const { conditions, bindings: whereBindings } = buildWhereParams(opts.where)
      const where = conditions.join(" AND ")

      const sql = `UPDATE "${tableName}" SET ${setParts.join(", ")} WHERE ${where} RETURNING *`
      return await d1Get(db, sql, [...setBindings, ...whereBindings])
    },

    delete: async (opts: { where: any }): Promise<void> => {
      const db = getDB()
      const { conditions, bindings } = buildWhereParams(opts.where)
      const sql = `DELETE FROM "${tableName}" WHERE ${conditions.join(" AND ")}`
      await d1Run(db, sql, bindings)
    },

    deleteMany: async (opts: { where: any }): Promise<void> => {
      const db = getDB()
      const { conditions, bindings } = buildWhereParams(opts.where)
      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""
      const sql = `DELETE FROM "${tableName}" ${where}`
      await d1Run(db, sql, bindings)
    },

    count: async (opts: { where?: any } = {}): Promise<number> => {
      const db = getDB()
      const { conditions, bindings } = opts.where ? buildWhereParams(opts.where) : { conditions: [], bindings: [] }
      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""
      const sql = `SELECT COUNT(*) as count FROM "${tableName}" ${where}`
      const row = await d1Get(db, sql, bindings)
      return (row as any)?.count || 0
    },

    upsert: async (opts: { where: any; create: any; update: any }): Promise<any> => {
      const db = getDB()
      const { conditions, bindings } = buildWhereParams(opts.where)
      const findSql = `SELECT * FROM "${tableName}" WHERE ${conditions.join(" AND ")} LIMIT 1`
      const existing = await d1Get(db, findSql, bindings)

      if (existing) {
        const setParts: string[] = []
        const setBindings: any[] = []
        for (const [k, v] of Object.entries(opts.update)) {
          setParts.push(`"${k}" = ?`)
          setBindings.push(v)
        }
        const updateSql = `UPDATE "${tableName}" SET ${setParts.join(", ")} WHERE ${conditions.join(" AND ")} RETURNING *`
        return await d1Get(db, updateSql, [...setBindings, ...bindings])
      } else {
        const data = { ...opts.create }
        if (!data.id) data.id = genId()
        const now = new Date().toISOString()
        const columns = await getTableColumns(db, tableName)
        if (!data.createdAt && columns.has("createdAt")) data.createdAt = now
        if (!data.updatedAt && columns.has("updatedAt")) data.updatedAt = now
        const keys = Object.keys(data)
        const placeholders = keys.map(() => "?").join(",")
        const values = keys.map(k => data[k])
        const sql = `INSERT INTO "${tableName}" (${keys.map(k => `"${k}"`).join(", ")}) VALUES (${placeholders}) RETURNING *`
        return await d1Get(db, sql, values)
      }
    },

    createMany: async (opts: { data: any[] }): Promise<void> => {
      const db = getDB()
      const columns = await getTableColumns(db, tableName)
      const now = new Date().toISOString()
      for (const d of opts.data) {
        const data = { ...d }
        if (!data.id) data.id = genId()
        if (!data.createdAt && columns.has("createdAt")) data.createdAt = now
        if (!data.updatedAt && columns.has("updatedAt")) data.updatedAt = now
        const keys = Object.keys(data)
        const placeholders = keys.map(() => "?").join(",")
        const values = keys.map(k => data[k])
        const sql = `INSERT INTO "${tableName}" (${keys.map(k => `"${k}"`).join(", ")}) VALUES (${placeholders})`
        await d1Run(db, sql, values)
      }
    },
  }
}

export const prisma = {
  $transaction: async (operations: any[]) => {
    const results = []
    for (const op of operations) {
      results.push(typeof op === "function" ? await op() : op)
    }
    return results
  },

  user: createModel("User"),
  profile: createModel("Profile"),
  category: createModel("Category"),
  referenceImage: createModel("ReferenceImage"),
  practiceSession: createModel("PracticeSession"),
  drawingSubmission: createModel("DrawingSubmission"),
  achievement: createModel("Achievement"),
  userAchievement: createModel("UserAchievement"),
  challenge: createModel("Challenge"),
  challengeParticipant: createModel("ChallengeParticipant"),
  communityPost: createModel("CommunityPost"),
  comment: createModel("Comment"),
  like: createModel("Like"),
  follow: createModel("Follow"),
  collection: createModel("Collection"),
  collectionItem: createModel("CollectionItem"),
  bookmark: createModel("Bookmark"),
  article: createModel("Article"),
}
