import { AppExpress } from "./ExpressRacer/app.js";
import cors from 'cors'
import { user } from "./route.js";
import { AppDatabase } from "./ExpressRacer/app_database.js";
import { User } from "./entity.js";
import { app_api } from "./ExpressRacer/app_api.js";
import { ApiDocs } from "./middleware.js";
import { AppRoute } from "./ExpressRacer/app_route.js";

const app = new AppExpress()
const rute_develop = new AppRoute()

rute_develop.subroute({
    name: 'api docs',
    url: '/api',
    method: 'get',
    controller({ req, res, next, utils }) {
        const data = app_api.showApi()
        utils.success(res, {
            message: 'Sukses',
            data,
        })
    },
})
const db = new AppDatabase()
export const main_db = await db.sqlite({
    config: {
        pathLocalDatabase: './tes/main.db'
    },
    entities: [User]
})

app.layer(cors())
app.layer(app.bodyparser())

app.route({
    mainUrl: '/user',
    route: user.app
})
app.route({
    mainUrl: '/',
    route: rute_develop.app
})

app.layer(ApiDocs.use(), app.errorCatcher())

app.listen(3000)