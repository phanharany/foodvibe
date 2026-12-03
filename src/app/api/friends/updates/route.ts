import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const statusKinds = ['GENERAL', 'FOOD'] as const;
const presenceOptions = ['ONLINE', 'AWAY', 'OFFLINE'] as const;

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const friendships = await prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: user.id }, { receiverId: user.id }],
      },
      select: { requesterId: true, receiverId: true },
    });
    const friendIds = friendships.map((friendship) =>
      friendship.requesterId === user.id ? friendship.receiverId : friendship.requesterId
    );
    const updates = await prisma.statusUpdate.findMany({
      where: { authorId: { in: [user.id, ...friendIds] } },
      include: {
        author: {
          select: { id: true, name: true, avatar: true, presence: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return NextResponse.json({ updates, presence: user.presence });
  } catch (error) {
    console.error('Lỗi tải cập nhật bạn bè:', error);
    return NextResponse.json({ error: 'Không thể tải cập nhật bạn bè' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Dữ liệu cập nhật không hợp lệ' }, { status: 400 });
    }
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const kind = body.kind;
    if (!content || content.length > 280 || !statusKinds.includes(kind)) {
      return NextResponse.json(
        { error: 'Nội dung phải có từ 1 đến 280 ký tự và chọn đúng loại cập nhật' },
        { status: 400 }
      );
    }

    const update = await prisma.statusUpdate.create({
      data: { authorId: user.id, content, kind },
      include: {
        author: {
          select: { id: true, name: true, avatar: true, presence: true },
        },
      },
    });

    return NextResponse.json({ update }, { status: 201 });
  } catch (error) {
    console.error('Lỗi đăng cập nhật:', error);
    return NextResponse.json({ error: 'Không thể đăng cập nhật' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || !presenceOptions.includes(body.presence)) {
      return NextResponse.json({ error: 'Trạng thái hiện diện không hợp lệ' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { presence: body.presence },
      select: { presence: true },
    });

    return NextResponse.json({ presence: updatedUser.presence });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái hiện diện:', error);
    return NextResponse.json({ error: 'Không thể cập nhật trạng thái hiện diện' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const updateId = new URL(req.url).searchParams.get('id');
    if (!updateId) {
      return NextResponse.json({ error: 'Thiếu mã cập nhật' }, { status: 400 });
    }

    const update = await prisma.statusUpdate.findUnique({ where: { id: updateId } });
    if (!update || update.authorId !== user.id) {
      return NextResponse.json({ error: 'Không tìm thấy cập nhật của bạn' }, { status: 404 });
    }

    await prisma.statusUpdate.delete({ where: { id: updateId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Lỗi xoá cập nhật:', error);
    return NextResponse.json({ error: 'Không thể xoá cập nhật' }, { status: 500 });
  }
}
