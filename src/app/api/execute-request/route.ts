import { NextRequest, NextResponse } from 'next/server';
import { getErrorData } from '~/utils/error';
import { ExecuteRequestBody, ExecuteRequestResponse } from './types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ExecuteRequestBody;

    if (!body.method || !body.url) {
      return NextResponse.json(
        { error: 'Missing required fields (method or url)' },
        { status: 400 },
      );
    }

    try {
      new URL(body.url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    const startTime = Date.now();

    try {
      const fetchOptions: RequestInit = {
        method: body.method.toUpperCase(),
        signal: AbortSignal.timeout(30000),
      };

      const headers: Record<string, string> = {};
      if (body.headers) {
        Object.entries(body.headers).forEach(([key, value]) => {
          if (key && value) {
            headers[key] = value;
          }
        });
      }

      if (Object.keys(headers).length > 0) {
        fetchOptions.headers = headers;
      }

      if (body.body && ['POST', 'PUT', 'PATCH'].includes(body.method.toUpperCase())) {
        fetchOptions.body = body.body;
      }

      const fetchResponse = await fetch(body.url, fetchOptions);
      const endTime = Date.now();
      const duration = endTime - startTime;

      const responseText = await fetchResponse.text();
      const responseSize = new Blob([responseText]).size;

      const responseHeaders: Record<string, string> = {};
      fetchResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      const responseData: ExecuteRequestResponse = {
        statusCode: fetchResponse.status,
        statusText: fetchResponse.statusText,
        responseBody: responseText,
        responseSize,
        duration,
        headers: responseHeaders,
      };

      return NextResponse.json({
        success: true,
        response: responseData,
      });
    } catch (fetchError) {
      const endTime = Date.now();
      const duration = endTime - startTime;

      let errorMessage = 'Network error occurred';
      let errorType = 'network';

      if (fetchError instanceof Error) {
        if (fetchError.name === 'AbortError') {
          errorMessage = 'Request timeout (30 seconds)';
          errorType = 'timeout';
        } else if (fetchError.name === 'TypeError') {
          errorMessage = 'Network error or CORS issue';
          errorType = 'cors';
        } else {
          errorMessage = fetchError.message;
        }
      }

      return NextResponse.json(
        {
          success: false,
          error: {
            message: errorMessage,
            type: errorType,
            duration,
          },
        },
        { status: 400 },
      );
    }
  } catch (error) {
    const { message } = getErrorData(error, 'An unexpected error occurred');

    return NextResponse.json(
      {
        success: false,
        error: {
          message: 'Internal Server Error: ' + message,
          type: 'server',
        },
      },
      { status: 500 },
    );
  }
}
