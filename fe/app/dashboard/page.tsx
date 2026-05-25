"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useState } from "react"
import { Plus, Copy, Check, ExternalLink, User, Link2, Sparkles, ArrowRight } from "lucide-react"
import { fetchUrls, createUrl, type UrlData } from "./api"

export default function DashboardPage() {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState("")
  const [urlError, setUrlError] = useState("")
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const queryClient = useQueryClient()

  const validateUrl = (value: string): boolean => {
    if (!value.trim()) {
      setUrlError("URL is required")
      return false
    }

    try {
      const urlObj = new URL(value)
      if (!urlObj.protocol.match(/^https?:$/)) {
        setUrlError("URL must use HTTP or HTTPS protocol")
        return false
      }
      setUrlError("")
      return true
    } catch {
      setUrlError("Please enter a valid URL")
      return false
    }
  }

  const createUrlMutation = useMutation({
    mutationFn: createUrl,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['urls'] })
      setUrl("")
      setUrlError("")
      setOpen(false)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateUrl(url)) {
      createUrlMutation.mutate(url)
    }
  }

  const handleCopyUrl = async (urlCode: string, id: number) => {
    const shortUrl = `http://localhost:3001/url/${urlCode}`
    try {
      await navigator.clipboard.writeText(shortUrl)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['urls'],
    queryFn: fetchUrls,
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-12 px-4 max-w-6xl">
        {/* Hero Header */}
        <div className="mb-12 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">URL Shortener Dashboard</span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
            Your Shortened URLs
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Create, manage, and share your shortened links with ease
          </p>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-1 bg-primary rounded-full" />
            <div>
              <h2 className="text-xl font-semibold">All Links</h2>
              <p className="text-sm text-muted-foreground">
                {data ? `${data.length} total` : 'Loading...'}
              </p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg hover:shadow-xl transition-all">
                <Plus className="mr-2 h-5 w-5" />
                Create New Link
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[540px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <Link2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-2xl">Create Short Link</DialogTitle>
                      <DialogDescription className="text-base">
                        Transform your long URL into a shareable short link
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                <Separator className="my-6" />
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="url" className="text-base font-medium">
                      Destination URL
                    </Label>
                    <div className="relative">
                      <Input
                        id="url"
                        type="url"
                        placeholder="https://example.com/your/long/url/here"
                        value={url}
                        onChange={(e) => {
                          setUrl(e.target.value)
                          if (urlError) validateUrl(e.target.value)
                        }}
                        onBlur={() => url && validateUrl(url)}
                        className={`h-12 pl-4 pr-4 text-base ${urlError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                      />
                    </div>
                    {urlError && (
                      <p className="text-sm text-destructive flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-destructive" />
                        {urlError}
                      </p>
                    )}
                  </div>
                  {createUrlMutation.isError && (
                    <Alert variant="destructive" className="border-l-4">
                      <AlertDescription className="text-sm">
                        {axios.isAxiosError(createUrlMutation.error)
                          ? createUrlMutation.error.response?.data?.message || createUrlMutation.error.message
                          : createUrlMutation.error instanceof Error
                          ? createUrlMutation.error.message
                          : "Failed to create URL. Please try again."}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <DialogFooter className="mt-8 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOpen(false)
                      setUrl("")
                      setUrlError("")
                    }}
                    disabled={createUrlMutation.isPending}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createUrlMutation.isPending}
                    className="flex-1 shadow-md"
                  >
                    {createUrlMutation.isPending ? (
                      <>
                        <span className="animate-pulse">Creating...</span>
                      </>
                    ) : (
                      <>
                        Create Link
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Content Area */}
        <div>
          {isError && (
            <Alert variant="destructive" className="border-l-4">
              <AlertDescription className="text-sm">
                {axios.isAxiosError(error)
                  ? error.response?.data?.message || error.message
                  : error instanceof Error
                  ? error.message
                  : "Failed to load URLs. Please try again."}
              </AlertDescription>
            </Alert>
          )}

          {isLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-24 rounded-full" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {data && data.length === 0 && (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 mb-6">
                  <Link2 className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold mb-2">No links yet</h3>
                <p className="text-muted-foreground mb-8 max-w-sm">
                  Start by creating your first shortened URL to make sharing easier
                </p>
                <Button onClick={() => setOpen(true)} size="lg" className="shadow-md">
                  <Plus className="mr-2 h-5 w-5" />
                  Create Your First Link
                </Button>
              </CardContent>
            </Card>
          )}

          {data && data.length > 0 && (
            <div className="space-y-4">
              {data.map((url) => (
                <Card 
                  key={url.id} 
                  className="group hover:shadow-lg transition-all duration-200 border-l-4 border-l-primary overflow-hidden"
                >
                  <CardContent className="p-0">
                    <div className="p-6 space-y-4">
                      {/* Header with Code and Actions */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="h-9 px-4 text-base font-mono font-semibold">
                            {url.url_code}
                          </Badge>
                          <Badge variant="outline" className="h-9 px-3 text-xs">
                            ID: {url.id}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(`http://localhost:3001/url/${url.url_code}`, '_blank')}
                            className="h-9 px-4 shadow-sm transition-all"
                          >
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Visit
                          </Button>
                          <Button
                            variant={copiedId === url.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleCopyUrl(url.url_code, url.id)}
                            className="h-9 px-4 shadow-sm transition-all"
                          >
                            {copiedId === url.id ? (
                              <>
                                <Check className="h-4 w-4 mr-2" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy Link
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      <Separator />

                      {/* URL Details */}
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Destination
                            </p>
                            <a
                              href={url.original_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-foreground hover:text-primary transition-colors break-all line-clamp-2 group-hover:underline"
                            >
                              {url.original_url}
                            </a>
                          </div>
                        </div>

                        {url?.user?.username && (
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                              <User className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Created by
                              </p>
                              <p className="text-sm font-medium">{url.user.username}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Hover Effect Bar */}
                    <div className="h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}