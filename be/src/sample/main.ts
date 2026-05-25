import 'dotenv/config'
import cors from 'cors'
import './route.js'
import { user } from "./route.js";


export const app = new AppExpress()
app.layer(cors(), app.bodyparser())

export const user_route = app.route({
    mainUrl: '/user',
    route: user.app
})

app.layer(app.errorCatcher)


app.listen(3000)