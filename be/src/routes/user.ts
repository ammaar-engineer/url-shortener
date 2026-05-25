import { size, string } from "superstruct";
import { AppRoute } from "../ExpressRacer/app_route.js";
import { main_db } from "../main.js";
import { User } from "../entity.js";

export const user_route = new AppRoute()

user_route.subroute({
    name: 'register',
    url: '/register',
    method: 'post',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const bodyRequirement = {
            email: size(string(), 4, 20),
            username: size(string(), 4, 20),
            password: size(string(), 4, 20)
        }
        utils.assert(req.body, bodyRequirement)
        const {email, password, username} = req.body

        const userRp = main_db.getRepo(User)
        const e_user = new User()
        e_user.email = email
        e_user.password = password
        e_user.username = username
        let id = null
        await userRp.safe(
            async() => {
                id = (await userRp.native.save(e_user)).id
            },
            {
                'SQLITE_CONSTRAINT_UNIQUE': 'Account already exist'
            }
        )
        utils.success(res, {
            message: 'Login succed',
            data: {
                token: utils.jwt.createToken({id: id, username}, {secretKey: 'lop yu :3'})
            }
        })
    }
})

user_route.subroute({
    name: 'login',
    url: '/login',
    method: 'post',
    asynchronous: true,
    async controller({ req, res, next, utils }) {
        const bodyRequirement = {
            email: size(string(), 4, 20),
            password: size(string(), 4, 20)
        }
        utils.assert(req.body, bodyRequirement)
        const {email, password} = req.body

        const userRp = main_db.getRepo(User)
        const findOther = await userRp.native.findOne({
            where: {
                email: email
            }
        })
        if (!findOther) {
            utils.error.notFound('Account not found')
            return
        }

        if (findOther.password !== password) {
            utils.error.unauthorized('Wrong email or password')
            return
        }
        
        utils.success(res, {
            message: 'Login succedd',
            data: {
                token: utils.jwt.createToken({id: findOther.id, username: findOther.username}, {secretKey: 'lop yu :3'})
            }
        })
    }
})