import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express'
import express from 'express'
import type { consistent_output, constUtils, SubRouteScheme } from './types.js'
import { error_development, ErrorType } from './app_error.js'
import { assert, object } from 'superstruct'
import { JWT_KEY } from './env.js'
import jwt from 'jsonwebtoken'
import { fh } from './app_tool.js'
import { app_api } from './app_api.js'


export class AppRoute<P extends Record<string, any>> {
    private app_route = express.Router()
    baseUrl = ''
    private injectUtils = {} as P

    constructor({injectUtils}: {injectUtils?: P} = {}) {
        this.injectUtils = injectUtils || {} as P
    }

    subroute = ({
        name,
        url, 
        method,
        controller,
        asynchronous = false,
        beforeController, 
        afterController,
    }: SubRouteScheme<P>) => {

        const utils: constUtils & P = {
            success: (res: Response, json: consistent_output) => {
                const msg: consistent_output = {
                    statusCode: 200,
                    errorCode: '',
                    success: true,
                    ...json
                }
                res.status(msg.statusCode as number).json(msg)
            },
            error: new ErrorType(),
            assert: (data: any, struct: any) => {
                try {
                    app_api.submitAPi({
                        name: name as string,
                        url: this.baseUrl + url,
                        required: {
                            body: Object.keys(struct)
                        },
                        method: method
                    })
                    const cvrtObj = object(struct)
                    assert(data, cvrtObj)
                } catch (err: any) {
                    // Tugas nanti untuk error message yg enak
                    console.log(err.failures())
                    error_development.badRequest(err.message)
                }
            },
            jwt: {
                createToken(data, config) {
                    const secretKey = config?.secretKey || JWT_KEY
                    const jwtConfig = config?.jwtConfig || {}
                    const token = jwt.sign(data, secretKey, jwtConfig)
                    return token
                },
                verifyToken(data, config) {
                    try {
                        const secretKey = config?.secretKey || JWT_KEY
                        const verify = jwt.verify(data, secretKey)
                        return verify
                    } catch (err) {
                        error_development.badRequest('Invalid token')
                    }
                },
            },
            auth: {
                google: {
                    async verifyClientToken() {
                        const res = await fh.fetch({
                            url: 'https://www.googleapis.com/oauth2/v3/userinfo',
                            method: 'GET'
                        })
                        if (!res.success) {
                            error_development.internalServerError('verfiy google token error')
                            return
                        } 
                        return res.data
                    },
                }
            },
            ...this.injectUtils
        }

        const ifAsync = async (req: Request, res: Response, next: NextFunction) => {
            try {
                await controller({req, res, next, utils})
            } catch (err) {
                next(err)
            }
        }
        const notAsync = (req: Request, res: Response, next: NextFunction) => {
            try {
                controller({req, res, next, utils})
            } catch (err) {
                next(err)
            }
        }

        this.app_route[method](
            url, 
            ...beforeController || [],
            asynchronous ? ifAsync : notAsync, // posisi controller
            ...afterController || [])
    }
    app = (url?:string) => {
        this.baseUrl = url || ''
        return this.app_route
    }
}