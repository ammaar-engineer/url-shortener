import { app_api } from "./ExpressRacer/app_api.js";
import { MiddlewareMaker } from "./ExpressRacer/app_middleware.js";

export const ApiDocs = MiddlewareMaker({
    func({ req, res, next, param }) {
        console.log(app_api.showApi())
        next()
    },
})