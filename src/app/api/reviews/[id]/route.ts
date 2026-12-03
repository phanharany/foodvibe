import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const review = await prisma.review.findUnique({
      where: { id: params.id },
      include: { restaurant: true },
    });

    if (!review) {
      return NextResponse.json({ error: 'Không tìm thấy đánh giá' }, { status: 404 });
    }

    // Only review author or ADMIN can delete
    if (review.userId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Bạn không có quyền xoá bài đánh giá này' },
        { status: 403 }
      );
    }

    // If Admin deleted it, we can notify the user
    if (user.role === 'ADMIN' && review.userId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: review.userId,
          title: 'Bài đánh giá bị gỡ bỏ',
          message: `Bài đánh giá của bạn tại quán "${review.restaurant.name}" đã bị Quản trị viên gỡ bỏ do vi phạm tiêu chuẩn cộng đồng hoặc sai sự thật.`,
          type: 'SYSTEM',
        },
      });
    }

    // Delete related reports first if any
    await prisma.report.deleteMany({
      where: { reviewId: params.id },
    });

    await prisma.review.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Đã gỡ bài đánh giá thành công' });
  } catch (error: any) {
    console.error('Lỗi xoá review:', error);
    return NextResponse.json({ error: 'Không thể xoá đánh giá' }, { status: 500 });
  }
}
