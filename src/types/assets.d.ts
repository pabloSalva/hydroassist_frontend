declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

// Declaraciones globales
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      REACT_APP_API_URL?: string;
      REACT_APP_CHATBOT_URL?: string;
      REACT_APP_MAP_CENTER_LAT?: string;
      REACT_APP_MAP_CENTER_LNG?: string;
      REACT_APP_MAP_ZOOM?: string;
    }
  }
  
  const process: {
    env: NodeJS.ProcessEnv;
  };
}

export {};