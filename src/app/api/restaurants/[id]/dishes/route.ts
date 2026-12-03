import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!restaurant) {
      return NextResponse.json({ error: 'Không tìm thấy quán ăn' }, { status: 404 });
    }

    if (restaurant.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Bạn không có quyền quản lý menu của quán này' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, image, category } = body;

    if (!name || price === undefined || price === null) {
      return NextResponse.json({ error: 'Vui lòng nhập tên món và giá tiền' }, { status: 400 });
    }

    const dish = await prisma.dish.create({
      data: {
        restaurantId: restaurant.id,
        name,
        description: description || null,
        price: parseInt(price.toString(), 10),
        image: image || null,
        category: category || 'Món chính',
        isAvailable: true,
      },
    });

    return NextResponse.json({ success: true, dish });
  } catch (error: any) {
    console.error('Lỗi thêm món ăn:', error);
    return NextResponse.json({ error: 'Không thể thêm món ăn' }, { status: 500 });
  }
}
