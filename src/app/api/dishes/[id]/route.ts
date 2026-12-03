import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const dish = await prisma.dish.findUnique({
      where: { id: params.id },
      include: { restaurant: true },
    });

    if (!dish) {
      return NextResponse.json({ error: 'Không tìm thấy món ăn' }, { status: 404 });
    }

    if (dish.restaurant.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền chỉnh sửa món ăn này' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, image, category, isAvailable } = body;

    const updated = await prisma.dish.update({
      where: { id: params.id },
      data: {
        name,
        description,
        price: price !== undefined ? parseInt(price.toString(), 10) : undefined,
        image,
        category,
        isAvailable,
      },
    });

    return NextResponse.json({ success: true, dish: updated });
  } catch (error: any) {
    console.error('Lỗi cập nhật món ăn:', error);
    return NextResponse.json({ error: 'Không thể cập nhật món ăn' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const dish = await prisma.dish.findUnique({
      where: { id: params.id },
      include: { restaurant: true },
    });

    if (!dish) {
      return NextResponse.json({ error: 'Không tìm thấy món ăn' }, { status: 404 });
    }

    if (dish.restaurant.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền xoá món ăn này' }, { status: 403 });
    }

    await prisma.dish.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Đã xoá món ăn' });
  } catch (error: any) {
    console.error('Lỗi xoá món ăn:', error);
    return NextResponse.json({ error: 'Không thể xoá món ăn' }, { status: 500 });
  }
}
