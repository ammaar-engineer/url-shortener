import { object, size, string } from "superstruct";
import { AppRoute } from "./ExpressRacer/app_route.js";
import { main_db } from "./main.js";
import { User } from "./entity.js";
import { error_development } from "./ExpressRacer/app_error.js";
import { ApiDocs } from "./middleware.js";

export const user = new AppRoute()

user.subroute({
    name: 'get user',
    url: '/',
    method: 'get',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const {success} = utils
        const userRp = main_db.getRepo(User)
        success(res, {
            message: 'Haiii semua sukses',
            data: await userRp.native.find()
        })
    },
})

user.subroute({
    name: 'create user',
    url: '/',
    method: 'post',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        // const body = object({
        //     name: size(string(), 4, 9)
        // })
        // utils.assert(req.body, body)
        const userRp = main_db.getRepo(User)
        const user_c = new User()
        user_c.name = req.body.name
        await userRp.safe(
            async () => await userRp.native.save(user_c), {
            'SQLITE_CONSTRAINT_UNIQUE': 'Account already exists'
        })

        utils.success(res, {
            message: 'Sukses dibuat atas nama ' + req.body.name,
        })
    },
})

user.subroute({
    name: 'finduser',
    url: '/find',
    method: 'post',
    asynchronous: true,
    afterController: [ApiDocs.use()],
    async controller({ req, res, next, utils }) {
        const bodyScheme = {
            name: size(string(), 2, 10)
        }
        utils.assert(req.body, bodyScheme)

        const userRp = main_db.getRepo(User)
        const data = await userRp.safe(
            () => userRp.native.find({
                where: {name: req.body.name},
            })
        )
        if (data.length < 1) error_development.notFound('Account not found')
        utils.success(res, {
            message: 'Data sukses di ambil',
            data: data
        })
    },
})