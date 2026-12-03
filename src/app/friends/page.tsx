'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  UserPlus,
  Search,
  CheckCircle2,
  XCircle,
  CalendarHeart,
  UserMinus,
  AlertCircle,
  Share2,
  MessageCircle,
  Utensils,
  Circle,
  Clock3,
  Trash2,
  Copy,
} from 'lucide-react';
import Link from 'next/link';

type StatusUpdate = {
  id: string;
  content: string;
  kind: 'GENERAL' | 'FOOD';
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatar: string | null;
    presence: 'ONLINE' | 'AWAY' | 'OFFLINE';
  };
};

type Presence = 'ONLINE' | 'AWAY' | 'OFFLINE';

export default function FriendsPage() {
  const { user, isLoading } = useAuth();
  const [friends, setFriends] = useState<any[]>([]);
  const [pendingReceived, setPendingReceived] = useState<any[]>([]);
  const [pendingSent, setPendingSent] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ isError?: boolean; msg: string } | null>(null);
  const [updates, setUpdates] = useState<StatusUpdate[]>([]);
  const [presence, setPresence] = useState<Presence>('OFFLINE');
  const [statusContent, setStatusContent] = useState('');
  const [statusKind, setStatusKind] = useState<'GENERAL' | 'FOOD'>('FOOD');
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const handleShareFriendsPage = async () => {
    const url = `${window.location.origin}/friends`;
    const shareData = {
      title: 'Kết nối bạn bè trên FoodVibe',
      text: `${user?.name} mời bạn tham gia FoodVibe để cùng khám phá quán ngon và rủ nhau đi ăn!`,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          setFeedback({ isError: true, msg: 'Không thể mở ứng dụng chia sẻ.' });
        }
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${shareData.text} ${url}`);
      setFeedback({ msg: 'Đã sao chép lời mời. Hãy dán vào Messenger, Zalo hoặc ứng dụng khác!' });
    } catch {
      setFeedback({ isError: true, msg: 'Không thể sao chép liên kết. Vui lòng thử lại trên HTTPS hoặc localhost.' });
    }
  };

  const shareToZalo = (text: string, url: string) => {
    window.open(
      `https://zalo.me/share?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareToMessenger = async (text: string, url: string) => {
    window.open('https://www.messenger.com/', '_blank', 'noopener,noreferrer');
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setFeedback({ msg: 'Đã sao chép nội dung. Hãy dán vào cuộc trò chuyện trên Messenger!' });
    } catch {
      setFeedback({ isError: true, msg: 'Không thể sao chép nội dung để chia sẻ qua Messenger.' });
    }
  };

  const shareStatusUpdate = async (update: StatusUpdate, platform: 'zalo' | 'messenger' | 'copy') => {
    const url = `${window.location.origin}/friends#status-${update.id}`;
    const text = `${update.author.name}: ${update.content}`;

    if (platform === 'zalo') {
      shareToZalo(text, url);
      return;
    }
    if (platform === 'messenger') {
      await shareToMessenger(text, url);
      return;
    }

    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setFeedback({ msg: 'Đã sao chép cập nhật để chia sẻ!' });
    } catch {
      setFeedback({ isError: true, msg: 'Không thể sao chép cập nhật. Vui lòng thử lại trên HTTPS hoặc localhost.' });
    }
  };

  const fetchFriendsData = async (query = '') => {
    try {
      const url = query ? `/api/friends?q=${encodeURIComponent(query)}` : '/api/friends';
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setFriends(data.friends || []);
        setPendingReceived(data.pendingReceived || []);
        setPendingSent(data.pendingSent || []);
        setSearchResults(data.searchResults || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusUpdates = async () => {
    try {
      const res = await fetch('/api/friends/updates');
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ isError: true, msg: data.error || 'Không thể tải cập nhật bạn bè.' });
        return;
      }
      setUpdates(data.updates || []);
      setPresence(data.presence || 'OFFLINE');
    } catch {
      setFeedback({ isError: true, msg: 'Không thể kết nối để tải cập nhật bạn bè.' });
    }
  };

  useEffect(() => {
    if (user) {
      fetchFriendsData();
      fetchStatusUpdates();
    }
  }, [user]);

  const handleCreateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmittingStatus(true);
    try {
      const res = await fetch('/api/friends/updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: statusContent, kind: statusKind }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ isError: true, msg: data.error || 'Không thể đăng cập nhật.' });
        return;
      }
      setStatusContent('');
      setFeedback({ msg: 'Đã chia sẻ cập nhật với bạn bè!' });
      await fetchStatusUpdates();
    } catch {
      setFeedback({ isError: true, msg: 'Lỗi kết nối máy chủ khi đăng cập nhật.' });
    } finally {
      setSubmittingStatus(false);
    }
  };

  const handlePresenceChange = async (nextPresence: Presence) => {
    const previousPresence = presence;
    setPresence(nextPresence);
    try {
      const res = await fetch('/api/friends/updates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presence: nextPresence }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPresence(previousPresence);
        setFeedback({ isError: true, msg: data.error || 'Không thể cập nhật trạng thái.' });
        return;
      }
      setFeedback({ msg: 'Đã cập nhật trạng thái hiện diện.' });
      await fetchStatusUpdates();
    } catch {
      setPresence(previousPresence);
      setFeedback({ isError: true, msg: 'Lỗi kết nối máy chủ khi cập nhật trạng thái.' });
    }
  };

  const handleDeleteStatus = async (updateId: string) => {
    if (!confirm('Bạn có chắc muốn xoá cập nhật này?')) return;
    try {
      const res = await fetch(`/api/friends/updates?id=${encodeURIComponent(updateId)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ isError: true, msg: data.error || 'Không thể xoá cập nhật.' });
        return;
      }
      setUpdates((current) => current.filter((update) => update.id !== updateId));
      setFeedback({ msg: 'Đã xoá cập nhật.' });
    } catch {
      setFeedback({ isError: true, msg: 'Lỗi kết nối máy chủ khi xoá cập nhật.' });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFriendsData(searchQuery.trim());
  };

  // Send friend request
  const handleSendRequest = async (receiverId: string) => {
    setFeedback(null);
    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ isError: true, msg: data.error || 'Có lỗi xảy ra' });
      } else {
        setFeedback({ isError: false, msg: 'Đã gửi lời mời kết bạn!' });
        fetchFriendsData(searchQuery);
      }
    } catch {
      setFeedback({ isError: true, msg: 'Lỗi kết nối máy chủ' });
    }
  };

  // Accept or Decline
  const handleRespond = async (friendshipId: string, action: 'ACCEPT' | 'DECLINE') => {
    try {
      const res = await fetch('/api/friends', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendshipId, action }),
      });
      if (res.ok) fetchFriendsData(searchQuery);
    } catch (e) {
      console.error(e);
    }
  };

  // Unfriend
  const handleUnfriend = async (friendshipId: string) => {
    if (!confirm('Bạn có chắc muốn huỷ kết bạn?')) return;
    try {
      const res = await fetch(`/api/friends?id=${friendshipId}`, { method: 'DELETE' });
      if (res.ok) fetchFriendsData(searchQuery);
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) return <div className="text-center py-20 text-zinc-400">Đang tải...</div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-zinc-200 text-center space-y-4 shadow-sm">
        <Users className="w-12 h-12 text-zinc-400 mx-auto" />
        <h2 className="text-xl font-bold text-zinc-900">Tính Năng Kết Bạn Ẩm Thực</h2>
        <p className="text-xs text-zinc-500">
          Vui lòng đăng nhập để kết bạn và tạo các kèo rủ nhau đi ăn.
        </p>
        <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-br from-brand-600 via-orange-500 to-amber-400 p-6 text-white shadow-lg shadow-orange-200/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2.5">
              <Users className="w-8 h-8 text-white" />
              <span>Bạn Bè Ẩm Thực & Kết Nối</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1">
              Tìm kiếm bạn bè có chung sở thích ăn uống và cùng nhau lập hội đi ăn.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleShareFriendsPage}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Share2 className="w-4 h-4" />
              Chia sẻ...
            </button>
            <button
              type="button"
              onClick={() => shareToZalo('Kết nối bạn bè trên FoodVibe', `${window.location.origin}/friends`)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition"
              title="Chia sẻ trang Bạn bè qua Zalo"
            >
              <MessageCircle className="w-4 h-4" />
              Zalo
            </button>
            <button
              type="button"
              onClick={() =>
                shareToMessenger(
                  `${user?.name} mời bạn tham gia FoodVibe để cùng khám phá quán ngon và rủ nhau đi ăn!`,
                  `${window.location.origin}/friends`
                )
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition"
              title="Sao chép lời mời và mở Messenger"
            >
              <MessageCircle className="w-4 h-4" />
              Messenger
            </button>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-3 gap-3">
        {[
          { label: 'Bạn bè', value: friends.length, icon: Users, color: 'text-brand-600 bg-brand-50' },
          { label: 'Lời mời mới', value: pendingReceived.length, icon: UserPlus, color: 'text-amber-700 bg-amber-50' },
          { label: 'Đang hoạt động', value: friends.filter((item) => item.user.presence === 'ONLINE').length, icon: Circle, color: 'text-emerald-700 bg-emerald-50' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.color}`}>
                <Icon className={`w-4 h-4 ${stat.label === 'Đang hoạt động' ? 'fill-current' : ''}`} />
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

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreateStatus}
          className="lg:col-span-5 bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm space-y-4"
        >
          <div>
            <h2 className="text-sm font-bold text-zinc-900">Chia sẻ trạng thái</h2>
            <p className="text-xs text-zinc-500 mt-1">Cập nhật tâm trạng hoặc rủ bạn bè cùng ăn nhé.</p>
          </div>
          <select
            value={statusKind}
            onChange={(e) => setStatusKind(e.target.value as 'GENERAL' | 'FOOD')}
            className="w-full text-xs border border-zinc-200 rounded-xl p-2.5 bg-zinc-50 focus:bg-white focus:outline-none focus:border-brand-500"
          >
            <option value="FOOD">🍜 Ăn uống / đang tìm kèo</option>
            <option value="GENERAL">💬 Cập nhật chung</option>
          </select>
          <textarea
            value={statusContent}
            onChange={(e) => setStatusContent(e.target.value)}
            maxLength={280}
            required
            rows={3}
            placeholder="Ví dụ: Trưa nay mình rảnh, ai đi ăn phở không?"
            className="w-full text-xs border border-zinc-200 rounded-xl p-3 bg-zinc-50 focus:bg-white focus:outline-none focus:border-brand-500 resize-y"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-zinc-400">{statusContent.length}/280</span>
            <button
              type="submit"
              disabled={submittingStatus || !statusContent.trim()}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition disabled:opacity-50"
            >
              {submittingStatus ? 'Đang đăng...' : 'Đăng cập nhật'}
            </button>
          </div>
          <div className="border-t border-zinc-100 pt-4">
            <label className="block text-xs font-bold text-zinc-800 mb-2">Trạng thái hiện diện</label>
            <div className="flex flex-wrap gap-2">
              {([
                ['ONLINE', 'Đang hoạt động', 'text-emerald-700 bg-emerald-50 border-emerald-200'],
                ['AWAY', 'Vắng mặt', 'text-amber-700 bg-amber-50 border-amber-200'],
                ['OFFLINE', 'Ẩn trạng thái', 'text-zinc-600 bg-zinc-50 border-zinc-200'],
              ] as const).map(([value, label, color]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handlePresenceChange(value)}
                  aria-pressed={presence === value}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 border rounded-xl text-[11px] font-bold transition ${
                    presence === value ? color : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
                  }`}
                >
                  <Circle className={`w-2.5 h-2.5 fill-current ${value === 'ONLINE' ? 'text-emerald-500' : value === 'AWAY' ? 'text-amber-500' : 'text-zinc-400'}`} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="lg:col-span-7 bg-zinc-50/70 p-6 rounded-3xl border border-zinc-200/80 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Cập nhật từ bạn bè</h2>
              <p className="text-xs text-zinc-500 mt-1">Bài đăng của bạn và những người bạn đã kết nối.</p>
            </div>
            <button
              type="button"
              onClick={fetchStatusUpdates}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Làm mới
            </button>
          </div>
          {updates.length === 0 ? (
            <div className="p-6 bg-white rounded-2xl border border-dashed border-zinc-200 text-center text-xs text-zinc-400">
              Chưa có cập nhật nào. Hãy đăng trạng thái đầu tiên hoặc kết nối thêm bạn bè!
            </div>
          ) : (
            <div className="max-h-[520px] overflow-y-auto space-y-3 pr-1">
              {updates.map((update) => (
                <article
                  id={`status-${update.id}`}
                  key={update.id}
                  className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-sm space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={update.author.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(update.author.name)}`}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border border-zinc-200"
                      />
                      <span
                        title={update.author.presence === 'ONLINE' ? 'Đang hoạt động' : update.author.presence === 'AWAY' ? 'Vắng mặt' : 'Ẩn trạng thái'}
                        className={`absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full border-2 border-white ${
                          update.author.presence === 'ONLINE' ? 'bg-emerald-500' : update.author.presence === 'AWAY' ? 'bg-amber-400' : 'bg-zinc-300'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900">{update.author.name}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          update.kind === 'FOOD' ? 'bg-orange-50 text-orange-700' : 'bg-brand-50 text-brand-700'
                        }`}>
                          {update.kind === 'FOOD' ? <Utensils className="w-3 h-3" /> : <MessageCircle className="w-3 h-3" />}
                          {update.kind === 'FOOD' ? 'Ăn uống' : 'Cập nhật chung'}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        <Clock3 className="inline w-3 h-3 mr-1" />
                        {new Date(update.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    {update.author.id === user.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteStatus(update.id)}
                        title="Xoá cập nhật"
                        className="p-1.5 text-zinc-300 hover:text-red-500 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-zinc-700 whitespace-pre-wrap break-words">{update.content}</p>
                  <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-2">
                    <button
                      type="button"
                      onClick={() => shareStatusUpdate(update, 'zalo')}
                      className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100"
                    >
                      Chia sẻ Zalo
                    </button>
                    <button
                      type="button"
                      onClick={() => shareStatusUpdate(update, 'messenger')}
                      className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-brand-700 bg-brand-50 hover:bg-brand-100"
                    >
                      Chia sẻ Messenger
                    </button>
                    <button
                      type="button"
                      onClick={() => shareStatusUpdate(update, 'copy')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200"
                    >
                      <Copy className="w-3 h-3" /> Sao chép
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Search for new friends */}
      <div className="bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-brand-600" />
              <span>{searchQuery.trim() ? 'Kết quả tìm kiếm' : 'Gợi ý kết nối'}</span>
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1">
              {searchQuery.trim() ? `Tìm thấy ${searchResults.length} người phù hợp` : 'Những người bạn có thể quen trên FoodVibe'}
            </p>
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                fetchFriendsData();
              }}
              className="text-[11px] font-bold text-brand-600 hover:underline"
            >
              Xem gợi ý
            </button>
          )}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên người dùng hoặc email..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-zinc-50 rounded-xl border border-zinc-200 focus:bg-white focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            Tìm kiếm
          </button>
        </form>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {searchResults.map((person) => (
              <div
                key={person.id}
                className="p-3.5 rounded-2xl border border-zinc-200 flex items-center justify-between gap-3 bg-zinc-50/50"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={person.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${person.name}`}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover border"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">{person.name}</p>
                    <p className="text-[10px] text-zinc-400 truncate">{person.email}</p>
                  </div>
                </div>
                {person.relationship?.status === 'ACCEPTED' ? (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-[11px] shrink-0">
                    Bạn bè
                  </span>
                ) : person.relationship?.status === 'PENDING' ? (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 font-bold text-[11px] shrink-0">
                    {person.relationship.isRequester ? 'Đã gửi' : 'Chờ phản hồi'}
                  </span>
                ) : (
                  <button
                    onClick={() => handleSendRequest(person.id)}
                    className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-[11px] shrink-0 shadow-sm"
                  >
                    Kết bạn
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {searchQuery.trim() && searchResults.length === 0 && (
          <div className="rounded-2xl border border-dashed border-zinc-200 px-4 py-6 text-center">
            <Search className="w-6 h-6 text-zinc-300 mx-auto mb-2" />
            <p className="text-xs text-zinc-500">Không tìm thấy người phù hợp.</p>
            <p className="text-[11px] text-zinc-400 mt-1">Thử tìm bằng tên hoặc email khác.</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Pending Friend Requests Received */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-wider flex items-center justify-between">
            <span>Lời mời kết bạn đã nhận</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {pendingReceived.length}
            </span>
          </h3>

          {pendingReceived.length === 0 ? (
            <div className="p-6 bg-white rounded-2xl border border-zinc-200 text-center text-xs text-zinc-400">
              Không có lời mời kết bạn nào đang chờ.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingReceived.map((req) => (
                <div
                  key={req.friendshipId}
                  className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={req.user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${req.user.name}`}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover border"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{req.user.name}</p>
                      <p className="text-[10px] text-zinc-400 truncate">{req.user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleRespond(req.friendshipId, 'ACCEPT')}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl"
                      title="Đồng ý"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleRespond(req.friendshipId, 'DECLINE')}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                      title="Từ chối"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pendingSent.length > 0 && (
            <div className="pt-2 space-y-3">
              <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                Lời mời bạn đã gửi ({pendingSent.length})
              </h4>
              {pendingSent.map((req) => (
                <div
                  key={req.friendshipId}
                  className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={req.user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${req.user.name}`}
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border border-amber-200"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{req.user.name}</p>
                      <p className="text-[10px] text-amber-700">Đang chờ phản hồi</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnfriend(req.friendshipId)}
                    className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-zinc-500 hover:text-red-600 hover:bg-white"
                  >
                    Huỷ
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accepted Friends List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-wider flex items-center justify-between">
            <span>Danh sách bạn bè ({friends.length})</span>
          </h3>

          {friends.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-zinc-200 text-center text-xs text-zinc-400 space-y-2">
              <Users className="w-8 h-8 text-zinc-300 mx-auto" />
              <p>Bạn chưa kết bạn với ai. Hãy tìm kiếm ở trên để kết nối bạn bè ngay!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {friends.map((item) => (
                <div
                  key={item.friendshipId}
                  className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-sm flex items-center justify-between gap-3 hover:border-brand-300 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${item.user.name}`}
                      alt=""
                      className="w-11 h-11 rounded-full object-cover border border-zinc-200"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{item.user.name}</p>
                      <p className="text-[10px] text-zinc-400 truncate">{item.user.email}</p>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                        item.user.presence === 'ONLINE' ? 'text-emerald-600' : item.user.presence === 'AWAY' ? 'text-amber-600' : 'text-zinc-400'
                      }`}>
                        <Circle className="w-2 h-2 fill-current" />
                        {item.user.presence === 'ONLINE' ? 'Đang hoạt động' : item.user.presence === 'AWAY' ? 'Vắng mặt' : 'Ẩn trạng thái'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/restaurants`}
                      title="Chọn quán & Rủ đi ăn"
                      className="p-2 text-brand-600 hover:bg-brand-50 rounded-xl transition"
                    >
                      <CalendarHeart className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleUnfriend(item.friendshipId)}
                      title="Huỷ kết bạn"
                      className="p-2 text-zinc-300 hover:text-red-500 rounded-xl transition"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
