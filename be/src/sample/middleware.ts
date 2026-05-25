import { User } from "./entity.js"
import { AppDatabase, MiddlewareMaker } from "./index.js"

export const auth = MiddlewareMaker<{name: string}>({
    func({ req, res, next, param, utils }) {
        const {error} = utils
        const {name} = req.body
        if (name !== param.name) {
            error.unauthorized('Not authorized user')
            return
        }
        next()
    },
})

export const db = new AppDatabase()
// db.mysql({
//     config: {
//         username: 'root',
//         database: 'race',
//         password: '',
//         host: 'localhost',
//         port: 3306
//     },
//     entities: [User]
// })
export const ins_db = await db.sqlite({
    config: {
        pathLocalDatabase: './db/amarix.db'
    },
    entities: [User]
})