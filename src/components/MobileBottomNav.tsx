'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, UtensilsCrossed, Dice5, CalendarHeart, Users, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [
    { href: '/', label: 'Trang chủ', icon: Home },
    { href: '/restaurants', label: 'Quán ăn', icon: UtensilsCrossed },
    {
      href: '/trua-nay-an-gi',
      label: 'Quay món',
      icon: Dice5,
      isSpecial: true,
    },
    {
      href: '/invitations',
      label: 'Kèo ăn',
      icon: CalendarHeart,
      badge: user?.unreadCount && user.unreadCount > 0 ? user.unreadCount : null,
    },
    {
      href: user ? '/profile' : '/friends',
      label: user ? 'Cá nhân' : 'Bạn bè',
      icon: user ? User : Users,
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 border-t border-zinc-200 dark:border-zinc-800 backdrop-blur-lg px-2 py-1 shadow-lg safe-bottom">
      <div className="flex items-center justify-around h-14">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.isSpecial) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -top-3 flex flex-col items-center group"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-600 via-orange-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/40 group-active:scale-95 transition-transform ring-4 ring-white dark:ring-zinc-900">
                  <Icon className="w-6 h-6 animate-spin-slow" />
                </div>
                <span className="text-[10px] font-bold mt-0.5 text-brand-600 dark:text-brand-400">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-colors ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge ? (
                  <span className="absolute -top-1 -right-2 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center ring-2 ring-white dark:ring-zinc-900">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
