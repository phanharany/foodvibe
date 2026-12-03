import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
      include: {
        dishes: {
          orderBy: { createdAt: 'desc' },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, name: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        owner: {
          select: { id: true, name: true, avatar: true, phone: true },
        },
      },
    });

    if (!restaurant) {
      return NextResponse.json({ error: 'Không tìm thấy quán ăn' }, { status: 404 });
    }

    const totalReviews = restaurant.reviews.length;
    const avgRating =
      totalReviews > 0
        ? Number((restaurant.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1))
        : 5.0;

    return NextResponse.json({
      restaurant: {
        ...restaurant,
        avgRating,
        totalReviews,
      },
    });
  } catch (error: any) {
    console.error('Lỗi chi tiết quán:', error);
    return NextResponse.json({ error: 'Lỗi tải dữ liệu quán ăn' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const existing = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy quán' }, { status: 404 });
    }

    if (existing.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Bạn không có quyền chỉnh sửa quán này' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, address, city, district, phone, openingHours, priceRange, coverImage, images } = body;

    const updated = await prisma.restaurant.update({
      where: { id: params.id },
      data: {
        name,
        description,
        address,
        city,
        district,
        phone,
        openingHours,
        priceRange,
        coverImage,
        images: Array.isArray(images) ? JSON.stringify(images) : undefined,
      },
    });

    return NextResponse.json({ success: true, restaurant: updated });
  } catch (error: any) {
    console.error('Lỗi cập nhật quán:', error);
    return NextResponse.json({ error: 'Không thể cập nhật thông tin quán' }, { status: 500 });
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

    const existing = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Không tìm thấy quán' }, { status: 404 });
    }

    if (existing.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Bạn không có quyền xoá quán này' }, { status: 403 });
    }

    await prisma.restaurant.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Đã xoá quán ăn thành công' });
  } catch (error: any) {
    console.error('Lỗi xoá quán:', error);
    return NextResponse.json({ error: 'Không thể xoá quán' }, { status: 500 });
  }
}
