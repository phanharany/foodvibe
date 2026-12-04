'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Calendar,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Clock3,
  Inbox,
  MapPin,
  Send,
  Utensils,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime, formatVND } from '@/lib/utils';

type Invitation = any;

export default function InvitationsHubPage() {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [receivedList, setReceivedList] = useState<Invitation[]>([]);
  const [sentList, setSentList] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ isError?: boolean; msg: string } | null>(null);

  const fetchInvitations = async () => {
    try {
      const res = await fetch('/api/invitations');
      const data = await res.json();
      if (res.ok) {
        setReceivedList(data.received || []);
        setSentList(data.sent || []);
      } else {
        setFeedback({ isError: true, msg: data.error || 'Không thể tải danh sách lời mời.' });
      }
    } catch {
      setFeedback({ isError: true, msg: 'Không thể kết nối để tải danh sách lời mời.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchInvitations();
  }, [user]);

  const handleRespond = async (
    invitationId: string,
    status: 'ACCEPTED' | 'DECLINED' | 'CANCELLED'
  ) => {
    setFeedback(null);
    try {
      const res = await fetch('/api/invitations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ isError: true, msg: data.error || 'Không thể cập nhật lời mời.' });
        return;
      }
      if (status === 'ACCEPTED') setFeedback({ msg: 'Bạn đã đồng ý tham gia kèo ăn này! 🎉' });
      if (status === 'DECLINED') setFeedback({ msg: 'Đã phản hồi từ chối lời mời.' });
      if (status === 'CANCELLED') setFeedback({ msg: 'Đã huỷ lời mời đi ăn.' });
      await fetchInvitations();
    } catch {
      setFeedback({ isError: true, msg: 'Lỗi kết nối máy chủ khi cập nhật lời mời.' });
    }
  };

  if (isLoading) return <div className="text-center py-20 text-zinc-400">Đang tải...</div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-zinc-200 text-center space-y-4 shadow-sm">
        <CalendarHeart className="w-12 h-12 text-zinc-400 mx-auto" />
        <h2 className="text-xl font-bold text-zinc-900">Tính Năng Rủ Nhau Đi Ăn</h2>
        <p className="text-xs text-zinc-500">
          Vui lòng đăng nhập để xem và gửi các lời mời đi ăn cùng bạn bè.
        </p>
        <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const pendingReceived = receivedList.filter((inv) => inv.status === 'PENDING');
  const pendingSent = sentList.filter((inv) => inv.status === 'PENDING');
  const acceptedCount =
    receivedList.filter((inv) => inv.status === 'ACCEPTED').length +
    sentList.filter((inv) => inv.status === 'ACCEPTED').length;

  const statusBadge = (status: string, isReceived: boolean) => {
    if (status === 'ACCEPTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {isReceived ? 'Đã đồng ý' : 'Bạn đã nhận lời'}
        </span>
      );
    }
    if (status === 'DECLINED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-600">
          <XCircle className="w-3.5 h-3.5" />
          {isReceived ? 'Đã từ chối' : 'Bạn bận mất rồi'}
        </span>
      );
    }
    if (status === 'CANCELLED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-600">
          <XCircle className="w-3.5 h-3.5" />
          Đã huỷ
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
        <Clock3 className="w-3.5 h-3.5" />
        Chờ phản hồi
      </span>
    );
  };

  const invitationCard = (inv: Invitation, isReceived: boolean) => {
    const person = isReceived ? inv.sender : inv.receiver;
    return (
      <article
        key={inv.id}
        className="bg-white rounded-3xl p-5 border border-zinc-200/80 shadow-sm flex flex-col justify-between space-y-4 hover:border-brand-300 transition"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={person.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(person.name)}`}
                alt=""
                className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-900 truncate">
                  {isReceived ? (
                    <>Bạn được <strong>{person.name}</strong> rủ đi ăn</>
                  ) : (
                    <>Bạn đã rủ <strong>{person.name}</strong></>
                  )}
                </p>
                <p className="text-[10px] text-zinc-400 flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3" />
                  {formatDateTime(inv.proposedTime)}
                </p>
              </div>
            </div>
            {statusBadge(inv.status, isReceived)}
          </div>

          <div className="bg-brand-50/60 p-3.5 rounded-2xl border border-brand-200/60 flex items-center gap-3">
            <img
              src={inv.dish?.image || inv.restaurant.coverImage}
              alt=""
              className="w-16 h-16 rounded-xl object-cover shrink-0 border border-brand-200"
            />
            <div className="min-w-0 flex-1">
              {inv.dish && (
                <p className="text-xs font-bold text-zinc-900 truncate">
                  <span className="text-brand-600">{inv.dish.name}</span>
                  {` · ${formatVND(inv.dish.price)}`}
                </p>
              )}
              {isReceived ? (
                <Link
                  href={`/restaurants/${inv.restaurant.id}`}
                  className="text-xs font-semibold text-zinc-700 hover:text-brand-600 truncate block mt-1"
                >
                  <strong>{inv.restaurant.name}</strong>
                </Link>
              ) : (
                <p className="text-xs font-semibold text-zinc-700 truncate mt-1">
                  <strong>{inv.restaurant.name}</strong>
                </p>
              )}
              <p className="text-[10px] text-zinc-400 truncate flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {inv.restaurant.address}
              </p>
            </div>
          </div>

          {inv.note && (
            <p className="text-xs text-zinc-600 bg-zinc-50 p-3 rounded-xl border border-zinc-100 italic break-words">
              “{inv.note}”
            </p>
          )}
        </div>

        {inv.status === 'PENDING' && (
          <div className="flex gap-2 pt-2 border-t border-zinc-100">
            {isReceived ? (
              <>
                <button
                  onClick={() => handleRespond(inv.id, 'ACCEPTED')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Đồng ý đi ăn
                </button>
                <button
                  onClick={() => handleRespond(inv.id, 'DECLINED')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-100 border border-zinc-200 rounded-xl transition"
                >
                  <XCircle className="w-4 h-4" />
                  Bận mất rồi
                </button>
              </>
            ) : (
              <button
                onClick={() => handleRespond(inv.id, 'CANCELLED')}
                className="ml-auto px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition"
              >
                Huỷ lời mời
              </button>
            )}
          </div>
        )}
      </article>
    );
  };

  const currentList = activeTab === 'received' ? receivedList : sentList;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-br from-brand-600 via-orange-500 to-amber-400 p-6 text-white shadow-lg shadow-orange-200/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2.5">
              <CalendarHeart className="w-8 h-8 text-white" />
              <span>Kèo Ăn & Rủ Bạn Đi Ăn</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1">
              Tạo lịch hẹn, nhận lời mời và cùng bạn bè thưởng thức ẩm thực.
            </p>
          </div>
          <Link
            href="/restaurants"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition"
          >
            <Utensils className="w-4 h-4" />
            Chọn quán để rủ kèo
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Lời mời nhận', value: receivedList.length, icon: Inbox, color: 'text-brand-600 bg-brand-50' },
          { label: 'Chờ phản hồi', value: pendingReceived.length + pendingSent.length, icon: Clock3, color: 'text-amber-700 bg-amber-50' },
          { label: 'Đã đồng ý', value: acceptedCount, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'Lời mời đã gửi', value: sentList.length, icon: Send, color: 'text-blue-700 bg-blue-50' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xl font-black text-zinc-900 leading-none">{stat.value}</p>
                <p className="text-[10px] sm:text-xs text-zinc-500 mt-1">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </section>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            feedback.isError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback.isError ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      <section className="bg-white p-4 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              Danh sách kèo đi ăn
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Quản lý lời mời nhận và lời mời bạn đã gửi.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchInvitations}
            className="self-start text-xs font-bold text-brand-600 hover:underline"
          >
            Làm mới
          </button>
        </div>

        <div className="flex gap-2 p-1 bg-zinc-50 border border-zinc-200 rounded-2xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('received')}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'received'
                ? 'bg-white text-brand-700 shadow-sm border border-zinc-200'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Inbox className="w-4 h-4" />
            Đã nhận ({receivedList.length})
            {pendingReceived.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[9px]">
                {pendingReceived.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sent')}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'sent'
                ? 'bg-white text-brand-700 shadow-sm border border-zinc-200'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Send className="w-4 h-4" />
            Đã gửi ({sentList.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-xs text-zinc-400">Đang tải danh sách...</div>
        ) : currentList.length === 0 ? (
          <div className="p-8 bg-zinc-50/70 rounded-2xl border border-dashed border-zinc-200 text-center text-xs text-zinc-400 space-y-2">
            {activeTab === 'received' ? (
              <>
                <Inbox className="w-8 h-8 text-zinc-300 mx-auto" />
                <p>Bạn chưa nhận được lời mời đi ăn nào.</p>
              </>
            ) : (
              <>
                <Send className="w-8 h-8 text-zinc-300 mx-auto" />
                <p>Bạn chưa gửi lời mời đi ăn nào.</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentList.map((inv) => invitationCard(inv, activeTab === 'received'))}
          </div>
        )}
      </section>
    </div>
  );
}
