import { DataSource } from 'typeorm'
import { isDevelopmentEnv } from './env.js'
import { createClient } from 'redis'
import { error_development, SQLITE_ERROR_LIST, type SQLITE_ERROR_SCHEME } from './app_error.js'

export interface MysqlScheme {
    host: string
    port: number
    username: string
    password: string
    database: string
}
export interface SqliteScheme {
    pathLocalDatabase: string
}
export interface RedisScheme {
    url: string
}
export type RedisReturn = Promise<ReturnType<typeof createClient>>

export class AppDatabase {
    mysql = async ({config, entities}: {config: MysqlScheme, entities: any[]}) => {
        import ('reflect-metadata')
        const mysql = new DataSource({
            type: 'mysql',
            host: config.host,
            username: config.username,
            database: config.database,
            port: config.port,
            password: config.password,
            synchronize: isDevelopmentEnv(),
            entities: [...entities]
        })
        await mysql.initialize()
        return {
            getRepo: (entity: any) => {
                const repoobj = mysql.getRepository(entity)
                return {
                    native: repoobj,
                    safeSave: async(entity_sub: any) => {
                        try {
                            await repoobj.save(entity_sub)

                        } catch (err) {
                            // Poin error handling custom tanpa menggangu DX
                            // mysql lanjut nanti
                            console.log(err.driverError.code)
                        }
                    }
                }
            },
        }
    }
    sqlite = async({config, entities}: {config: SqliteScheme, entities: any[]}) => {
        import ('reflect-metadata')
        const sqlite = new DataSource({
            type: 'better-sqlite3',
            database: config.pathLocalDatabase,
            synchronize: isDevelopmentEnv(),
            entities: [...entities]
        })
        await sqlite.initialize()
        return {
            getRepo: (entity: any) => {
                const repoobj = sqlite.getRepository(entity)
                return {
                    native: repoobj,
                    safe: async<P>(saveAction: () => Promise<P>, customMessage?: Record<SQLITE_ERROR_SCHEME, string>): Promise<P> => {
                        try {
                            const result = await saveAction()
                            return result
                        } catch (err: any) {
                            const errorCode = err.driverError.code as string

                            isDevelopmentEnv({
                                action: () => console.log(errorCode)
                            })

                            const ERROR_LIST = SQLITE_ERROR_LIST as any
                            const ERROR_MESSAGE = customMessage as any
                            // Cek apakah ada dalam error list
                            if (!ERROR_LIST[errorCode] || !ERROR_MESSAGE[errorCode]) {
                                error_development.internalServerError("Database error")
                                return 'Error no code' as P
                            }
                            // Ada langsung eksekusi
                            ERROR_LIST[errorCode](ERROR_MESSAGE[errorCode])
                            return 'Error' as P
                        }
                    }
                }
            },
        }
    }
    redis = async({config}: {config: RedisScheme}): RedisReturn => {
        const redis = createClient({
            url: config.url
        })
        
        await redis.connect()
        return redis
    }
}