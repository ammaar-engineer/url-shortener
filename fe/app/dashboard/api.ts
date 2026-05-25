import axios from "axios"
import { consistent_output } from "@/server-output"

interface UrlData {
  id: number
  url_code: string
  original_url: string
  user: {
    username: string
  }
}

const API_BASE_URL = "http://localhost:3001"

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    Authorization: `Bearer ${token}`
  }
}

export const fetchUrls = async (): Promise<UrlData[]> => {
  const { data } = await axios.get<consistent_output>(
    `${API_BASE_URL}/url`,
    {
      headers: getAuthHeaders()
    }
  )
  
  if (!data.success) {
    throw new Error(data.message)
  }
  
  return data.data as UrlData[]
}

export const createUrl = async (originalUrl: string): Promise<consistent_output> => {
  const { data } = await axios.post<consistent_output>(
    `${API_BASE_URL}/url`,
    { url: originalUrl },
    {
      headers: getAuthHeaders()
    }
  )
  
  if (!data.success) {
    throw new Error(data.message)
  }
  
  return data
}

export const redirectUrl = async(code: string) => {
    window.location.href = `http://localhost:3001/url/${code}`
}

export type { UrlData }