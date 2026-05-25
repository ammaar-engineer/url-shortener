import 'dotenv/config'

interface EnvScheme {
    PORT: number
    NODE_ENV: string
    JWT_KEY: string
}

export const {PORT, NODE_ENV, JWT_KEY} = process.env as unknown as EnvScheme

export function isDevelopmentEnv({action}: {action?: () => void} = {}) {
    const in_developent = NODE_ENV == 'development'
    if (action && in_developent) action()
    return NODE_ENV == 'development'
}