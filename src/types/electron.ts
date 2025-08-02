export interface ElectronAPI {
  // Authentication
  onAuthSuccess: (callback: (data: any) => void) => void;
  openAuthWindow: (service: string) => Promise<any>;
  checkAuthStatus: (service: string) => Promise<boolean>;
  
  // Service management
  switchService: (service: string) => Promise<{ success: boolean; service: string }>;
  
  // Context sharing
  shareContext: (data: any) => Promise<{ success: boolean }>;
  
  // Project management
  createProject: (project: any) => Promise<{ success: boolean; project: any }>;
  updateProject: (projectId: string, data: any) => Promise<{ success: boolean }>;
  
  // General events
  removeAllListeners: (channel: string) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
  
  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        partition?: string;
        allowpopups?: boolean;
        websecurity?: boolean;
        nodeintegration?: boolean;
        plugins?: boolean;
      };
    }
  }
}