'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Star,
  MapPin,
  Clock,
  Phone,
  Utensils,
  Flag,
  CalendarHeart,
  Upload,
  Camera,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { formatVND, formatDate } from '@/lib/utils';
import ReportModal from '@/components/ReportModal';
import InviteModal from '@/components/InviteModal';

export default function RestaurantDetailPage() {
  const params = useParams();
  const restaurantId = params.id as string;
  const { user } = useAuth();

  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Review form state
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<{ isError?: boolean; text: string } | null>(null);

  // Modals state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ type: 'REVIEW' | 'RESTAURANT'; id: string; title: string }>({
    type: 'RESTAURANT',
    id: restaurantId,
    title: '',
  });

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedDishForInvite, setSelectedDishForInvite] = useState<any>(null);

  const fetchRestaurant = async () => {
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}`);
      const data = await res.json();
      if (res.ok) {
        setRestaurant(data.restaurant);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) fetchRestaurant();
  }, [restaurantId]);

  // Handle image upload for review
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.url) {
          setUploadedImages((prev) => [...prev, data.url]);
        }
      }
    } catch (err) {
      console.error('Lỗi tải ảnh:', err);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setReviewMsg({ isError: true, text: 'Vui lòng đăng nhập để gửi bài đánh giá' });
      return;
    }
    if (!content.trim()) {
      setReviewMsg({ isError: true, text: 'Vui lòng viết đôi lời cảm nhận về quán' });
      return;
    }

    setSubmittingReview(true);
    setReviewMsg(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId,
          rating,
          content,
          images: uploadedImages,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setReviewMsg({ isError: true, text: data.error || 'Có lỗi xảy ra' });
      } else {
        setReviewMsg({ isError: false, text: 'Đăng đánh giá thành công! Cảm ơn chia sẻ chân thực của bạn.' });
        setContent('');
        setUploadedImages([]);
        fetchRestaurant();
      }
    } catch {
      setReviewMsg({ isError: true, text: 'Lỗi kết nối máy chủ' });
    } finally {
      setSubmittingReview(false);
    }
  };

  // Delete Review (for author or Admin)
  const handleDeleteReview = async (revId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xoá bài đánh giá này?')) return;
    try {
      const res = await fetch(`/api/reviews/${revId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchRestaurant();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-zinc-400">Đang tải thông tin quán ăn...</div>;
  }

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-zinc-800">Không tìm thấy quán ăn</h2>
      </div>
    );
  }

  let galleryImages: string[] = [];
  try {
    galleryImages = JSON.parse(restaurant.images || '[]');
  } catch {
    galleryImages = [restaurant.coverImage];
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10">
      {/* Restaurant Header & Info */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-8 border border-zinc-200/80 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
        {/* Cover & Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden relative shadow">
            <img
              src={restaurant.coverImage}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-white/95 dark:bg-zinc-900/90 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1 shadow">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{restaurant.avgRating}</span>
              <span className="text-zinc-400 dark:text-zinc-500">({restaurant.totalReviews} đánh giá)</span>
            </div>
            <div className="absolute top-4 right-4 bg-zinc-900/80 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-white shadow">
              Mức giá: {restaurant.priceRange || '$$'}
            </div>
          </div>

          <div className="hidden md:flex flex-col gap-4 h-96">
            {galleryImages.slice(1, 3).map((img, idx) => (
              <div key={idx} className="flex-1 rounded-2xl overflow-hidden shadow">
                <img src={img} alt="Không gian quán" className="w-full h-full object-cover" />
              </div>
            ))}
            {galleryImages.length <= 1 && (
              <div className="flex-1 rounded-2xl bg-orange-50 dark:bg-zinc-800/60 border border-orange-100 dark:border-zinc-700 flex items-center justify-center text-xs text-orange-600 dark:text-orange-400 font-bold p-4 text-center">
                Hình ảnh thực tế được chụp tại {restaurant.name}
              </div>
            )}
          </div>
        </div>

        {/* Title, Details, Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 pt-2">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-zinc-900 dark:text-white">
              {restaurant.name}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <span>{restaurant.address}, {restaurant.city}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-zinc-600 dark:text-zinc-400 pt-1">
              {restaurant.openingHours && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  Giờ mở cửa: {restaurant.openingHours}
                </span>
              )}
              {restaurant.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  Hotline: {restaurant.phone}
                </span>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setSelectedDishForInvite(null);
                setInviteModalOpen(true);
              }}
              className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-amber-500 hover:from-brand-700 hover:to-amber-600 text-white font-bold text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 hover:scale-105 transition"
            >
              <CalendarHeart className="w-4 h-4" />
              <span>Rủ bạn bè đi ăn quán này</span>
            </button>

            <button
              onClick={() => {
                setReportTarget({
                  type: 'RESTAURANT',
                  id: restaurant.id,
                  title: restaurant.name,
                });
                setReportModalOpen(true);
              }}
              title="Báo xấu quán ăn này"
              className="p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-800 transition"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 pt-4">
          {restaurant.description}
        </p>
      </div>

      {/* Dishes / Menu Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
              <Utensils className="w-5 h-5 sm:w-6 sm:h-6 text-brand-600 dark:text-brand-400" />
              <span>Thực Đơn Món Ăn ({restaurant.dishes?.length || 0})</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Chọn món và rủ ngay bạn bè cùng đi ăn trưa/tối
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {restaurant.dishes?.map((dish: any) => (
            <div
              key={dish.id}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 sm:p-4 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex gap-3.5 sm:gap-4 items-center justify-between hover:border-brand-300 dark:hover:border-brand-500/50 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={dish.image || restaurant.coverImage}
                  alt={dish.name}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0 border border-zinc-100 dark:border-zinc-800"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase">
                    {dish.category}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate" title={dish.name}>
                    {dish.name}
                  </h4>
                  <p className="text-xs font-black text-amber-600 dark:text-amber-400">
                    {formatVND(dish.price)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedDishForInvite(dish);
                  setInviteModalOpen(true);
                }}
                title="Rủ bạn bè đi ăn món này"
                className="shrink-0 p-2.5 rounded-xl bg-orange-50 dark:bg-zinc-800 hover:bg-brand-600 text-brand-600 dark:text-brand-400 hover:text-white transition shadow-sm group"
              >
                <CalendarHeart className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews & Ratings Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
            Đánh Giá Từ Cộng Đồng ({restaurant.reviews?.length || 0})
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Người dùng tự do chia sẻ cảm nhận thực tế kèm ảnh chụp. Admin sẽ kiểm duyệt và gỡ bỏ các review sai sự thật.
          </p>
        </div>

        {/* WRITE REVIEW FORM */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4 transition-colors">
          <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Camera className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            <span>Viết Đánh Giá Của Bạn & Tải Ảnh Thực Tế</span>
          </h3>

          {reviewMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                reviewMsg.isError
                  ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              }`}
            >
              {reviewMsg.isError ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{reviewMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Rating Stars */}
            <div>
              <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5">
                Mức độ hài lòng của bạn:
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-200 dark:text-zinc-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 ml-2">
                  {rating === 5
                    ? 'Xuất sắc (5 sao)'
                    : rating === 4
                    ? 'Rất ngon (4 sao)'
                    : rating === 3
                    ? 'Bình thường (3 sao)'
                    : rating === 2
                    ? 'Tạm được (2 sao)'
                    : 'Chưa ngon (1 sao)'}
                </span>
              </div>
            </div>

            {/* Content text */}
            <div>
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Chia sẻ trải nghiệm thực tế về hương vị, thái độ phục vụ, không gian quán..."
                className="w-full text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3.5 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:border-brand-500"
              />
            </div>

            {/* Image upload */}
            <div>
              <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-2">
                Đính kèm hình ảnh thực tế bạn đã chụp:
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {uploadedImages.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 group">
                    <img src={img} alt="Ảnh review" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-80 hover:opacity-100 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <label className="w-20 h-20 rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-brand-500 dark:hover:border-brand-400 bg-zinc-50 dark:bg-zinc-800 hover:bg-orange-50/50 dark:hover:bg-zinc-750 flex flex-col items-center justify-center cursor-pointer transition text-zinc-400 hover:text-brand-600 dark:hover:text-brand-400">
                  <Upload className="w-5 h-5 mb-1" />
                  <span className="text-[10px] font-bold">Thêm ảnh</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>

                {uploadingImage && (
                  <span className="text-xs text-brand-600 dark:text-brand-400 font-semibold animate-pulse">
                    Đang tải ảnh lên...
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
              >
                {submittingReview ? 'Đang gửi...' : 'Đăng bài đánh giá'}
              </button>
            </div>
          </form>
        </div>

        {/* REVIEWS LIST */}
        <div className="space-y-4">
          {restaurant.reviews?.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 text-xs font-medium">
              Chưa có đánh giá nào cho quán này. Hãy là người đầu tiên để lại review!
            </div>
          ) : (
            restaurant.reviews?.map((rev: any) => {
              let revImages: string[] = [];
              try {
                revImages = JSON.parse(rev.images || '[]');
              } catch {
                revImages = [];
              }

              const canDelete = user && (user.role === 'ADMIN' || user.id === rev.userId);

              return (
                <div
                  key={rev.id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-zinc-200/80 dark:border-zinc-800 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${rev.user.name}`}
                        alt={rev.user.name}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-zinc-100 dark:border-zinc-800"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{rev.user.name}</h4>
                        <p className="text-[10px] text-zinc-400 dark:text-zinc-500">{formatDate(rev.createdAt)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-200 dark:text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Report button */}
                      <button
                        onClick={() => {
                          setReportTarget({
                            type: 'REVIEW',
                            id: rev.id,
                            title: `Review của ${rev.user.name}: "${rev.content.slice(0, 40)}..."`,
                          });
                          setReportModalOpen(true);
                        }}
                        title="Báo xấu bài đánh giá này"
                        className="text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition p-1"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete button (Author or Admin) */}
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteReview(rev.id)}
                          title={user?.role === 'ADMIN' ? 'Gỡ bài review (Admin)' : 'Xoá review của bạn'}
                          className="text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {rev.content}
                  </p>

                  {/* Real uploaded photos */}
                  {revImages.length > 0 && (
                    <div className="flex gap-2.5 overflow-x-auto pt-1 pb-1">
                      {revImages.map((img, i) => (
                        <a key={i} href={img} target="_blank" rel="noopener noreferrer">
                          <img
                            src={img}
                            alt="Ảnh chụp thực tế"
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-zinc-200 dark:border-zinc-700 shadow-sm hover:scale-105 transition shrink-0"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Modals */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        targetType={reportTarget.type}
        targetId={reportTarget.id}
        targetTitle={reportTarget.title}
      />

      <InviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        dishId={selectedDishForInvite?.id}
        dishName={selectedDishForInvite?.name}
        dishPrice={selectedDishForInvite?.price}
        dishImage={selectedDishForInvite?.image}
      />
    </div>
  );
}
