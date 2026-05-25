import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express'
import type { consistent_output } from './types.js'
import { ErrorType } from './app_error.js'


interface parameterMiddleware<T> {
    req: Request
    res: Response
    next: NextFunction
    param?: T
    utils: {
        success: (res: Response, json: consistent_output) => void,
        error: ErrorType
    }
}
interface MiddlewareCreateScheme<T> {
    func: ({req, res, next, param}: parameterMiddleware<T>) => void
}


export function MiddlewareMaker<T>({func}: MiddlewareCreateScheme<T>) {
    return {
        use: (param?: T) => {
            const utils = {
                success: (res: Response, json: consistent_output) => {
                    const msg: consistent_output = {
                        statusCode: 200,
                        errorCode: '',
                        success: true,
                        ...json
                    }
                    res.status(msg.statusCode as number).json(msg)
                },
                error: new ErrorType()
            }
            const param_cb = param || {} as T
            return (req: Request, res: Response, next: NextFunction) => {
                func({req, res, next, param: param_cb, utils})
            }
        }
    }
}