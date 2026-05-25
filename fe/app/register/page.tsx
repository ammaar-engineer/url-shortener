"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useMutation } from "@tanstack/react-query"
import { consistent_output } from "@/server-output"
import axios from "axios"
import { toast } from "sonner"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const registerMutation = useMutation({
    mutationFn: async (credentials: { email: string; username: string; password: string }) => {
      const { data } = await axios.post<consistent_output>("http://localhost:3001/user/register", credentials)
      
      if (!data.success) {
        throw new Error(data.message)
      }
      
      return data
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.data.token)
      toast.success('Registration success')
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    registerMutation.mutate({ email, username, password })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>
            Enter your information to create your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 py-4 pb-6">
            {registerMutation.isError && (
              <Alert variant="destructive">
                <AlertDescription>
                  {axios.isAxiosError(registerMutation.error)
                    ? registerMutation.error.response?.data?.message || registerMutation.error.message
                    : registerMutation.error instanceof Error
                    ? registerMutation.error.message
                    : "An unexpected error occurred. Please try again."}
                </AlertDescription>
              </Alert>
            )}
            {registerMutation.isSuccess && registerMutation.data && (
              <Alert>
                <AlertDescription>{registerMutation.data.message}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={registerMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={registerMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={registerMutation.isPending}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              type="submit" 
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Creating account..." : "Create account"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}