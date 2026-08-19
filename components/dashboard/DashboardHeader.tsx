"use client";

import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { useState, useRef, useEffect } from "react";

interface DashboardHeaderProps {
  user: Session["user"] | null;
  totalCredits: number;
}

export function DashboardHeader({ user, totalCredits }: DashboardHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-800 bg-gray-900/50 px-6 backdrop-blur-sm">
      {/* Left: Page title area */}
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-100">Dashboard</h2>
      </div>

      {/* Right: Credit badge + User avatar */}
      <div className="flex items-center gap-4">
        {/* Credit Badge */}
        <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-400">
          <span className="text-base">⚡</span>
          <span>{totalCredits} Credit{totalCredits !== 1 ? "s" : ""}</span>
        </div>

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-gray-800"
          >
            {user?.image ? (
              <img
                src={user.image}
                alt="Avatar"
                className="h-8 w-8 rounded-full border border-gray-700"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
            <span className="hidden text-sm font-medium text-gray-300 sm:block">
              {user?.name || user?.email || "User"}
            </span>
            <svg
              className={`h-4 w-4 text-gray-500 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-gray-700 bg-gray-800 py-2 shadow-xl">
              <div className="border-b border-gray-700 px-4 pb-2">
                <p className="text-sm font-medium text-gray-200">{user?.name || "User"}</p>
                <p className="text-xs text-gray-500">{user?.email || ""}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-400 transition hover:bg-gray-700"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}