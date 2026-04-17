/// <reference types="vite/client" />

declare module '*.css' {
    const css: string;
    export default css;
  }
  
  declare module '*.module.css' {
    const classes: { readonly [key: string]: string };
    export default classes;
  }
  
  declare module '*.scss' {
    const scss: string;
    export default scss;
  }
  
  declare module '*.sass' {
    const sass: string;
    export default sass;
  }