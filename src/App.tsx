import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Brain, Bot, Search, Settings, Plus, Share2, Menu, X } from 'lucide-react'
import './types/electron'

type Service = 'chatgpt' | 'claude' | 'perplexity'

interface Project {
  id: string
  name: string
  description: string
}

interface ServiceConfig {
  id: Service
  name: string
  icon: React.ReactNode
  color: string
  url: string
}

const services: ServiceConfig[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: <Bot className="w-4 h-4" />,
    color: 'rgb(16, 163, 127)',
    url: 'https://chatgpt.com'
  },
  {
    id: 'claude',
    name: 'Claude',
    icon: <Brain className="w-4 h-4" />,
    color: 'rgb(255, 165, 0)',
    url: 'https://claude.ai'
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    icon: <Search className="w-4 h-4" />,
    color: 'rgb(32, 201, 151)',
    url: 'https://perplexity.ai'
  }
]

const projects: Project[] = [
  { id: 'default', name: 'Default', description: 'General purpose' },
  { id: 'product-research', name: 'Product Research', description: 'Competitor analysis and feature planning' },
  { id: 'dissertation', name: 'Dissertation', description: 'PhD research on AI systems' }
]

export default function App() {
  const [activeService, setActiveService] = useState<Service>('chatgpt')
  const [currentProject, setCurrentProject] = useState('default')
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [authStatus, setAuthStatus] = useState<Record<Service, boolean>>({
    chatgpt: false,
    claude: false,
    perplexity: false
  })
  const [contextStats, setContextStats] = useState({
    conversations: 0,
    facts: 0,
    lastShared: null as Date | null
  })

  // Check if running in Electron
  const isElectron = typeof window !== 'undefined' && window.electronAPI;

  // Apply dark mode
  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  // Load auth status on mount
  useEffect(() => {
    if (isElectron) {
      // Check auth status for all services
      services.forEach(async (service) => {
        try {
          const isAuthenticated = await window.electronAPI.checkAuthStatus(service.id);
          setAuthStatus(prev => ({ ...prev, [service.id]: isAuthenticated }));
        } catch (error) {
          console.error('Error checking auth status:', error);
        }
      });

      // Listen for auth success events
      window.electronAPI.onAuthSuccess((data) => {
        console.log('Auth success received:', data);
        if (data.service) {
          setAuthStatus(prev => ({ ...prev, [data.service]: true }));
        }
      });
    }
  }, [isElectron]);

  const handleLogin = async (service: Service) => {
    if (isElectron) {
      try {
        console.log('Opening auth window for', service);
        await window.electronAPI.openAuthWindow(service);
      } catch (error) {
        console.error('Error opening auth window:', error);
      }
    } else {
      // Fallback for browser mode
      console.log('Login to', service)
      setTimeout(() => {
        setAuthStatus(prev => ({ ...prev, [service]: true }))
      }, 2000)
    }
  }

  const handleShareContext = async () => {
    if (isElectron) {
      try {
        const contextData = {
          service: activeService,
          project: currentProject,
          timestamp: new Date().toISOString()
        };
        await window.electronAPI.shareContext(contextData);
        console.log('Context shared successfully');
      } catch (error) {
        console.error('Error sharing context:', error);
      }
    } else {
      // Fallback for browser mode
      console.log('Sharing context from', activeService)
    }
    
    setContextStats(prev => ({
      ...prev,
      lastShared: new Date()
    }))
  }

  const getServiceConfig = (service: Service) => 
    services.find(s => s.id === service) || services[0]

  return (
    <div className="flex h-screen bg-background font-inter">
      {/* Sidebar - Perplexity inspired */}
      <div className={`
        border-r border-border bg-secondary/30 backdrop-blur-sm transition-all duration-300 ease-in-out
        ${sidebarVisible ? 'w-72' : 'w-16'}
      `}>
        {/* Header */}
        <div className={`px-6 py-5 border-b border-border/50 ${!sidebarVisible ? 'px-3' : ''}`}>
          {sidebarVisible ? (
            <>
              <h1 className="text-xl font-semibold tracking-tight">UnifyAI</h1>
              <p className="text-muted-foreground text-sm mt-1">AI Context Memory</p>
            </>
          ) : (
            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Project Selector */}
        {sidebarVisible && (
          <div className="px-6 py-4">
            <div className="text-label mb-3">Active Project</div>
            <Select value={currentProject} onValueChange={setCurrentProject}>
              <SelectTrigger className="bg-background/50 border-border/60 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {projects.map(project => (
                  <SelectItem key={project.id} value={project.id}>
                    <div>
                      <div className="font-medium text-sm">{project.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{project.description}</div>
                    </div>
                  </SelectItem>
                ))}
                <SelectItem value="new">
                  <div className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5" />
                    <span className="text-sm">Create New Project</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Service Status */}
        <div className={`py-2 ${sidebarVisible ? 'px-6' : 'px-3'}`}>
          {sidebarVisible && <div className="text-label mb-4">AI Services</div>}
          <div className="space-y-1.5">
            {services.map(service => (
              <div 
                key={service.id}
                className={`
                  group relative flex items-center rounded-md 
                  transition-all duration-200 cursor-pointer
                  ${sidebarVisible ? 'justify-between px-3 py-2.5' : 'justify-center p-2.5'}
                  ${activeService === service.id 
                    ? 'bg-accent/80 shadow-sm' 
                    : 'hover:bg-accent/40'
                  }
                `}
                onClick={() => setActiveService(service.id)}
                title={!sidebarVisible ? service.name : undefined}
              >
                {sidebarVisible ? (
                  <>
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-2 h-2 rounded-full transition-colors"
                        style={{ 
                          backgroundColor: authStatus[service.id] 
                            ? '#10b981' 
                            : 'hsl(var(--muted-foreground))'
                        }}
                      />
                      <div className="flex items-center gap-2.5">
                        {service.icon}
                        <span className="text-sm font-medium">{service.name}</span>
                      </div>
                    </div>
                    
                    {!authStatus[service.id] && (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="h-6 px-2 text-xs opacity-60 group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleLogin(service.id)
                        }}
                      >
                        Login
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="relative">
                    {service.icon}
                    <div 
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-background"
                      style={{ 
                        backgroundColor: authStatus[service.id] 
                          ? '#10b981' 
                          : 'hsl(var(--muted-foreground))'
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Context Stats */}
        {sidebarVisible && (
          <div className="px-6 py-4 mt-4">
            <div className="text-label mb-3">Context Memory</div>
            <div className="bg-card/40 border border-border/50 rounded-lg p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Conversations</span>
                  <Badge variant="secondary" className="text-xs">
                    {contextStats.conversations}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Extracted Facts</span>
                  <Badge variant="secondary" className="text-xs">
                    {contextStats.facts}
                  </Badge>
                </div>
                {contextStats.lastShared && (
                  <div className="pt-2 border-t border-border/30">
                    <div className="text-xs text-muted-foreground">
                      Last shared {contextStats.lastShared.toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Settings */}
        <div className={`mt-auto py-4 border-t border-border/50 ${sidebarVisible ? 'px-6' : 'px-3'}`}>
          <Button 
            variant="ghost" 
            className={`h-9 text-sm font-normal ${sidebarVisible ? 'w-full justify-start px-3' : 'w-10 p-0 justify-center'}`}
            title={!sidebarVisible ? 'Settings' : undefined}
          >
            <Settings className="w-4 h-4" />
            {sidebarVisible && <span className="ml-2">Settings</span>}
          </Button>
        </div>
      </div>

      {/* Main Content - Vercel inspired */}
      <div className="flex-1 flex flex-col bg-background">
        {/* Top Bar */}
        <div className="border-b border-border bg-background/80 backdrop-blur-sm">
          <div className="flex items-center justify-between px-6 py-3">
            {/* Sidebar Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarVisible(!sidebarVisible)}
              className="h-8 w-8 p-0"
            >
              {sidebarVisible ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>

            {/* Active Service Info */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {getServiceConfig(activeService).icon}
                <span className="text-sm font-medium">{getServiceConfig(activeService).name}</span>
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ 
                    backgroundColor: authStatus[activeService] 
                      ? '#10b981' 
                      : 'hsl(var(--muted-foreground))'
                  }}
                />
              </div>
              
              <Badge variant="outline" className="text-xs bg-background/50 text-muted-foreground border-border/60">
                {projects.find(p => p.id === currentProject)?.name}
              </Badge>
            </div>
            
            {/* Context Sharing Button */}
            <Button 
              size="sm" 
              variant="outline"
              onClick={handleShareContext}
              disabled={!authStatus[activeService] || contextStats.conversations === 0}
              className="h-8 px-3 text-xs bg-background border-border/60"
            >
              <Share2 className="w-3 h-3 mr-1.5" />
              Share Context
            </Button>
          </div>
        </div>

        {/* Service Content */}
        <div className="flex-1 overflow-hidden">
          {services.map(service => {
            const isActive = activeService === service.id
            const isAuthenticated = authStatus[service.id]
            
            return (
              <div
                key={service.id}
                className={`w-full h-full ${isActive ? 'block' : 'hidden'}`}
              >
                {isAuthenticated ? (
                  <div className="w-full h-full bg-background">
                    {isElectron ? (
                      React.createElement('webview', {
                        src: service.url,
                        className: 'w-full h-full',
                        partition: `persist:${service.id}`,
                        allowpopups: '',
                        websecurity: ''
                      } as any)
                    ) : (
                      /* Webview Placeholder for browser mode */
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center max-w-md px-6">
                          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/20 flex items-center justify-center">
                            {service.icon}
                          </div>
                          <h2 className="text-lg font-semibold mb-2">{service.name} Webview</h2>
                          <p className="text-sm text-muted-foreground mb-4">
                            The {service.name} interface will be rendered here in the Electron app
                          </p>
                          <div className="text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded-md inline-block">
                            {service.url}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-background">
                    <div className="text-center max-w-sm px-6">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/20 flex items-center justify-center">
                        {service.icon}
                      </div>
                      <h2 className="text-lg font-semibold mb-2">Connect to {service.name}</h2>
                      <p className="text-sm text-muted-foreground mb-6">
                        Sign in to {service.name} to access your conversations and enable context sharing
                      </p>
                      <Button 
                        onClick={() => handleLogin(service.id)}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        Connect {service.name}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}