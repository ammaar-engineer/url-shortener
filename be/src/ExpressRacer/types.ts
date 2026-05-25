import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express'
import type { ErrorType } from './app_error.js'

// global
export interface consistent_output {
    message: string
    data?: any
    statusCode?: number
    errorCode?: string
    success?: boolean
}

// app
export interface RouteScheme {
    mainUrl: string
    beforeController?: any[]
    afterController?: any[]
    route: any
}

// error_middleware
export interface error_structure {
    message: string
    data: any
    statusCode: number
    errorCode: string
    success: boolean
}


// app_route
export interface constUtils {
    success: (res: Response, json: consistent_output) => void,
    error: ErrorType,
    assert: (data: any, struct: any) => void
    jwt: {
        createToken: (data: any, config?: {secretKey?: string, jwtConfig?: Record<string, any>}) => string,
        verifyToken: (data: any, config?: {secretKey?: string}) => any
    }
    auth: {
        google: {
            verifyClientToken: () => Promise<any>
        }
    }
}
export interface parameter <Y> {
    req: Request
    res: Response
    next: NextFunction
    utils: constUtils & Y
}
export interface SubRouteScheme<Y> {
    name: string
    method: 'get' | 'post' | 'put' | 'delete'
    url: string
    controller: ({req, res, next}: parameter<Y>) => void | Promise<void>
    beforeController?: any[]
    afterController?: any[]
    asynchronous?: boolean
}