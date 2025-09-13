export interface GenerateCodeRequest {
  selectedLanguage: 'curl' | 'javascript' | 'python' | 'nodejs' | 'java' | 'csharp' | 'go' | 'xhr';
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface FetchOptions {
  method: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface CodeGenerator {
  generateCurl(config: GenerateCodeRequest): string;
  generateJavaScript(config: GenerateCodeRequest): string;
  generatePython(config: GenerateCodeRequest): string;
  generateNodeJS(config: GenerateCodeRequest): string;
  generateJava(config: GenerateCodeRequest): string;
  generateCSharp(config: GenerateCodeRequest): string;
  generateGo(config: GenerateCodeRequest): string;
  generateXHR(config: GenerateCodeRequest): string;
}
