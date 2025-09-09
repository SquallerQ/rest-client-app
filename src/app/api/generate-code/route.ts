import { NextRequest, NextResponse } from 'next/server';
import { getErrorData } from '~/utils/error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.selectedLanguage || !body.method || !body.url) {
      return NextResponse.json(
        { error: 'Missing required fields (selectedLanguage, method or url)' },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      code: 'Generated code',
    });
  } catch (error) {
    const { message } = getErrorData(error, 'An unexpected error occurred');

    return NextResponse.json({ error: 'Internal Server Error', message }, { status: 500 });
  }
}
