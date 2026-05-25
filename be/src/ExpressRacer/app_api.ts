interface allApiScheme {
    name: string
    method: 'post' | 'get' | 'put' | 'delete',
    url: string
    required: {
        body?: string[],
        header?: string[]
    }
}

export class AppApiDocs {
    allApi = {} as allApiScheme
    submitAPi = ({name, url, required, method}: allApiScheme) => {
        (this.allApi as any)[name] = {
            url,
            method,
            required,
        }
    }
    showApi = () => {
        console.log(this.allApi)
        return this.allApi
    }
}

export const app_api = new AppApiDocs()