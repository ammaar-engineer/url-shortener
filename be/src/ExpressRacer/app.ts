import express from 'express'
import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express'
import type { error_structure, RouteScheme } from './types.js'
import { isDevelopmentEnv, PORT } from './env.js'



export class AppExpress {
    app = express()

    layer = (...func: any) => {
        func.forEach((item: any) => {
            this.app.use(item)
        })
    }

    bodyparser = () => {
        return express.json()
    }

    route = ({mainUrl, beforeController, afterController, route}: RouteScheme) => {
        const route_app = route(mainUrl)
        this.app.use(mainUrl, ...beforeController || [], route_app, afterController || [])
        return route
    }

    errorCatcher = () => {
        return (err: ErrorRequestHandler, req: Request, res: Response, next: NextFunction) => {
            // Apa kita perlu menambahkan field error? biasa nya field ini berisi pesan list error dalam bentuk array
            const {statusCode, errorCode, success, message} = err as unknown as error_structure
            isDevelopmentEnv({
                action: () => console.log({
                    statusCode,
                    errorCode,
                    success,
                    message
                })
            })
            res.status(statusCode || 500).json({
                statusCode: statusCode || 500,
                errorCode: errorCode || 'INTERNAL_SERVER_ERROR',
                success: success || false,
                message: message || 'Internal server error'
            })
        }
    }

    listen = (port: number) => {
        this.app.listen(PORT || port)
    }
}