import { fh } from "./ExpressRacer/app_tool.js";

const tes = await fh.fetch({
    url: 'http://localhost:3000/user',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    send: {
        name: 'Amarix'
    }
})
console.log(tes)