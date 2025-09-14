import { NextRequest, NextResponse } from 'next/server';
import { ServerFirestoreService } from '~/lib/server-firestore-service';
import { getErrorData } from '~/utils/error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const history = await ServerFirestoreService.getUserRequestHistory(userId);

    return NextResponse.json({
      success: true,
      data: history,
    });
  } catch (error) {
    const { message } = getErrorData(error, 'Failed to fetch request history');

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const historyId = searchParams.get('historyId');
    const clearAll = searchParams.get('clearAll');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (clearAll === 'true') {
      await ServerFirestoreService.clearUserHistory(userId);
      return NextResponse.json({
        success: true,
        message: 'All history cleared successfully',
      });
    } else if (historyId) {
      await ServerFirestoreService.deleteRequestHistory(historyId, userId);
      return NextResponse.json({
        success: true,
        message: 'History item deleted successfully',
      });
    } else {
      return NextResponse.json(
        { error: 'Either historyId or clearAll=true is required' },
        { status: 400 },
      );
    }
  } catch (error) {
    const { message } = getErrorData(error, 'Failed to delete request history');

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}
