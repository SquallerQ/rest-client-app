import { NextRequest, NextResponse } from 'next/server';
import { getErrorData } from '~/utils/error';
import { CodeGenerator, FetchOptions, GenerateCodeRequest } from './types';

class RestCodeGenerator implements CodeGenerator {
  generateCurl(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;

    let command = `curl -X ${method}`;

    Object.entries(headers).forEach(([key, value]) => {
      if (key && value) {
        command += ` \\\n  -H "${key}: ${value}"`;
      }
    });

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      const escapedBody = body.replace(/'/g, "'\\''");
      command += ` \\\n  -d '${escapedBody}'`;
    }

    command += ` \\\n  "${url}"`;
    return command;
  }

  generateJavaScript(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;

    const options: FetchOptions = {
      method: method.toUpperCase(),
    };

    const filteredHeaders = Object.fromEntries(
      Object.entries(headers).filter(([key, value]) => key && value),
    );

    if (Object.keys(filteredHeaders).length > 0) {
      options.headers = filteredHeaders;
    }

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      options.body = body;
    }

    const optionsStr = JSON.stringify(options, null, 2);

    return `fetch("${url}", ${optionsStr})
  .then(response => {
    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }
    return response.json();
  })
  .then(data => {
    console.log('Success:', data);
  })
  .catch(error => {
    console.error('Error:', error);
  });`;
  }

  generatePython(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;

    let code = `import requests\nimport json\n\n`;

    code += `url = "${url}"\n`;

    const filteredHeaders = Object.fromEntries(
      Object.entries(headers).filter(([key, value]) => key && value),
    );

    if (Object.keys(filteredHeaders).length > 0) {
      code += `headers = ${JSON.stringify(filteredHeaders, null, 2)}\n`;
    }

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      try {
        const parsedBody = JSON.parse(body);
        code += `data = ${JSON.stringify(parsedBody, null, 2)}\n`;
      } catch {
        code += `data = """${body}"""\n`;
      }
    }

    code += `\ntry:\n`;
    const methodLower = method.toLowerCase();

    let requestCall = `    response = requests.${methodLower}(url`;

    if (Object.keys(filteredHeaders).length > 0) {
      requestCall += `, headers=headers`;
    }

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      const isJsonContent =
        headers['Content-Type']?.includes('application/json') ||
        headers['content-type']?.includes('application/json');

      if (isJsonContent) {
        try {
          JSON.parse(body);
          requestCall += `, json=data`;
        } catch {
          requestCall += `, data=data`;
        }
      } else {
        requestCall += `, data=data`;
      }
    }

    requestCall += `)\n`;
    code += requestCall;

    code += `    response.raise_for_status()  # Raises an HTTPError for bad responses\n`;
    code += `    result = response.json()\n`;
    code += `    print("Success:", result)\n`;
    code += `except requests.exceptions.RequestException as e:\n`;
    code += `    print("Error:", e)\n`;
    code += `except json.JSONDecodeError as e:\n`;
    code += `    print("JSON decode error:", e)\n`;
    code += `    print("Response text:", response.text)`;

    return code;
  }
  generateNodeJS(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;

    const headerStr = JSON.stringify(headers, null, 2);
    let code = `const fetch = require("node-fetch");

const url = "${url}";
const options = {
  method: "${method.toUpperCase()}",
  headers: ${headerStr}`;

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      code += `,
  body: ${JSON.stringify(body)}`;
    }

    code += `
};

(async () => {
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    console.log("Success:", data);
  } catch (error) {
    console.error("Error:", error);
  }
})();`;

    return code;
  }
  generateJava(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;
    let code = `import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;
import java.util.Map;

public class ApiRequest {
  public static void main(String[] args) throws Exception {
    HttpClient client = HttpClient.newHttpClient();

    HttpRequest.Builder builder = HttpRequest.newBuilder()
        .uri(URI.create("${url}"))
        .method("${method.toUpperCase()}", ${body ? `HttpRequest.BodyPublishers.ofString("${body}")` : 'HttpRequest.BodyPublishers.noBody()'});
`;

    for (const [key, value] of Object.entries(headers)) {
      code += `    builder.header("${key}", "${value}");\n`;
    }

    code += `
    HttpRequest request = builder.build();

    HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
    System.out.println(response.body());
  }
}`;
    return code;
  }
  generateCSharp(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;
    let code = `using System;
using System.Net.Http;
using System.Threading.Tasks;

class Program {
  static async Task Main() {
    using var client = new HttpClient();

    var request = new HttpRequestMessage(HttpMethod.${method.toUpperCase()}, "${url}");
`;

    for (const [key, value] of Object.entries(headers)) {
      code += `    request.Headers.Add("${key}", "${value}");\n`;
    }

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      code += `    request.Content = new StringContent("${body}");\n`;
    }

    code += `
    var response = await client.SendAsync(request);
    var responseBody = await response.Content.ReadAsStringAsync();
    Console.WriteLine(responseBody);
  }
}`;
    return code;
  }
  generateGo(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;
    let code = `package main

import (
  "bytes"
  "fmt"
  "io/ioutil"
  "net/http"
)

func main() {
  client := &http.Client{}
  req, err := http.NewRequest("${method.toUpperCase()}", "${url}", ${body ? `bytes.NewBuffer([]byte("${body}"))` : 'nil'})
  if err != nil {
    panic(err)
  }
`;

    for (const [key, value] of Object.entries(headers)) {
      code += `  req.Header.Set("${key}", "${value}")\n`;
    }

    code += `
  resp, err := client.Do(req)
  if err != nil {
    panic(err)
  }
  defer resp.Body.Close()

  body, _ := ioutil.ReadAll(resp.Body)
  fmt.Println(string(body))
}`;
    return code;
  }
  generateXHR(config: GenerateCodeRequest): string {
    const { method, url, headers = {}, body } = config;

    let code = `const xhr = new XMLHttpRequest();\n`;
    code += `xhr.open("${method.toUpperCase()}", "${url}", true);\n\n`;

    for (const [key, value] of Object.entries(headers)) {
      if (key && value) {
        code += `xhr.setRequestHeader("${key}", "${value}");\n`;
      }
    }

    code += `\n// Обработка ответа\n`;
    code += `xhr.onreadystatechange = function () {\n`;
    code += `  if (xhr.readyState === XMLHttpRequest.DONE) {\n`;
    code += `    if (xhr.status >= 200 && xhr.status < 300) {\n`;
    code += `      try {\n`;
    code += `        const json = JSON.parse(xhr.responseText);\n`;
    code += `        console.log("Success:", json);\n`;
    code += `      } catch (e) {\n`;
    code += `        console.log("Raw response:", xhr.responseText);\n`;
    code += `      }\n`;
    code += `    } else {\n`;
    code += `      console.error("Request failed with status", xhr.status);\n`;
    code += `    }\n`;
    code += `  }\n`;
    code += `};\n\n`;

    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      code += `xhr.send(${JSON.stringify(body)});\n`;
    } else {
      code += `xhr.send();\n`;
    }

    return code;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateCodeRequest;

    if (!body.selectedLanguage || !body.method || !body.url) {
      return NextResponse.json(
        { error: 'Missing required fields (selectedLanguage, method or url)' },
        { status: 400 },
      );
    }

    const generator = new RestCodeGenerator();
    let code: string;

    switch (body.selectedLanguage) {
      case 'curl':
        code = generator.generateCurl(body);
        break;
      case 'javascript':
        code = generator.generateJavaScript(body);
        break;
      case 'python':
        code = generator.generatePython(body);
        break;
      case 'nodejs':
        code = generator.generateNodeJS(body);
        break;
      case 'java':
        code = generator.generateJava(body);
        break;
      case 'csharp':
        code = generator.generateCSharp(body);
        break;
      case 'go':
        code = generator.generateGo(body);
        break;
      case 'xhr':
        code = generator.generateXHR(body);
        break;
      default:
        return NextResponse.json({ error: 'Unsupported language' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      code,
      language: body.selectedLanguage,
    });
  } catch (error) {
    const { message } = getErrorData(error, 'An unexpected error occurred');

    return NextResponse.json({ error: 'Internal Server Error', message }, { status: 500 });
  }
}
