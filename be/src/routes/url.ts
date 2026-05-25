import { size, string } from "superstruct";
import { Url } from "../entity.js";
import { AppRoute } from "../ExpressRacer/app_route.js";
import { main_db } from "../main.js";

export const url_route = new AppRoute({
    injectUtils: {
        generateUrlCode: () => {
            const arr = 'abcdefghijklmnopqrstuvwxyz123456789'.split("")
            let token = ''
            for (let i = 0; i < 6;i++) {
                token += arr[Math.floor(Math.random() * arr.length)]
            }
            return token
        }
    }
})

url_route.subroute({
    name: 'getRute',
    method: 'get',
    url: '/',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const token = req.headers['authorization']?.split(' ')[1]
        const {id} = utils.jwt.verifyToken(token, {secretKey: 'lop yu :3'})
        const urlRp = main_db.getRepo(Url)
        const userUrls = await urlRp.native.find({
            where: {
                user_id: id
            },
            select: {
                id: true,
                url_code: true,
                original_url: true,
                user: {
                    username: true
                }
            },
            relations: {
                user: true
            }
        })
        utils.success(res, {
            message: 'Success',
            data: userUrls
        })
    },
})

url_route.subroute({
    name: 'create url',
    url: '/',
    method: 'post',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        console.log('masuk')
        const body = {
            url: size(string(), 3, 100)
        }
        utils.assert(req.body, body)
        const {url} = req.body

        const token = req.headers['authorization']?.split(' ')[1]
        const {id} = utils.jwt.verifyToken(token,  {secretKey: 'lop yu :3'})
        const url_code = utils.generateUrlCode()

        const urlRp = main_db.getRepo(Url)
        const c_url = new Url()
        c_url.original_url = url
        c_url.url_code = url_code
        c_url.user_id = id
        await urlRp.safe(
            async() => await urlRp.native.save(c_url),
            {
                'SQLITE_CONSTRAINT_UNIQUE': 'Url already exist'
            }
        )
        utils.success(res, {
            message: 'Url created'
        })
    },
})

url_route.subroute({
    name: 'redirect url',
    url: '/:code',
    method: 'get',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const {code} = req.params
        const urlRp = main_db.getRepo(Url)
        const url = await urlRp.native.findOne({
            where: {url_code: code}
        })
        if (!url) utils.error.notFound('URL not found')
        res.redirect(url?.original_url)
    },
})