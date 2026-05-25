import { object, size, string } from "superstruct";
import { User } from "./entity.js";
import { RouteExpress } from "./index.js";
import { ins_db } from "./middleware.js";

export const user = new RouteExpress({
    injectUtils: {
        adminResponse: (name: string = 'cuak') => `${name}: Hai admin`
    }
})
user.subroute({
    url: '/',
    method: 'post',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const {assert, success, error, adminResponse, jwt} = utils
        const securityBody = object({
            name: size(string(), 3, 20)
        })
        assert(req.body, securityBody)

        const userRp = ins_db.getRepo(User)
        const user = new User()
        user.name = jwt.createToken(req.body.name)
        await userRp.save(user)

        success(res, {
            message: adminResponse(req.body.name),
            data: {user: (req as any)['role']}
        })
    },
})
user.subroute({
    url: '/',
    method: 'get',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const {success, adminResponse, error} = utils
        const userRp = ins_db.getRepo(User)
        const data = await userRp.find()
        success(res, {
            message: 'Sukses dikirim',
            data: data
        })
    },
})