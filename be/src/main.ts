import { Url, User } from "./entity.js";
import { AppExpress } from "./ExpressRacer/app.js";
import { AppDatabase } from "./ExpressRacer/app_database.js";
import { url_route } from "./routes/url.js";
import { user_route } from "./routes/user.js";
import cors from 'cors'

const app = new AppExpress()
const db = new AppDatabase()

export const main_db = await db.sqlite({
    config: {
        pathLocalDatabase: './local/main.db'
    },
    entities: [User, Url]
})


app.layer(cors(), app.bodyparser())

app.route({
    mainUrl: '/user',
    route: user_route.app
})
app.route({
    mainUrl: '/url',
    route: url_route.app
})

app.layer(app.errorCatcher())
app.listen(3001)