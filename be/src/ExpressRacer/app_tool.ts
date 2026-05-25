export interface ToolFetchScheme {
    mainUrl: string
}
export interface FetchScheme {
    url: string
    method: 'GET' | 'PUT' | 'POST' | 'DELETE'
    headers?: Record<string, string>
    send?: Record<string, any>
}

export class ToolFetch {
    mainUrl: string
    constructor({config}: {config: ToolFetchScheme}) {
        this.mainUrl = config.mainUrl
    }
    fetch = async ({url, method, headers, send}: FetchScheme) => {
        const res = await fetch(this.mainUrl + url, {
            method: method,
            headers: headers || {},
            body: JSON.stringify(send) || null
        })
        const data = await res.json()
        return {
            success: res.ok,
            data: data
        }
    }
}

export const fh = new ToolFetch({config: {mainUrl: ''}})