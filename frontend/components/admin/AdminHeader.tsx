"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { signOut } from "@/lib/session";

export default function AdminHeader() {
  return (
    <header
      className="
      h-16 sm:h-20
      sticky
      top-0
      z-40

      flex
      items-center
      justify-between

      px-4 sm:px-6

      border-b
      border-white/10

      bg-admin-panel/80
     
      "
    >
      {/* Left */}
      <div className="min-w-0">
        <h1
          className="
          text-base
          sm:text-xl
          font-bold

          
          
          
          

          
          

          truncate
           text-white"
        >
          Glamour Hair Studios Admin
        </h1>

        <p className="hidden sm:block text-xs text-slate-400">
          Management Dashboard
        </p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 text-sm font-medium rounded-2xl bg-white/5 border border-white/10 text-white transition hover:bg-white/10 whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4" aria-hidden />
          <span className="hidden sm:inline">View website</span>
          <span className="sm:hidden">Website</span>
        </Link>

        {/* Profile Card */}
        <div
          className="
          hidden sm:flex
          items-center
          gap-2 sm:gap-3

          px-2 sm:px-4
          py-2

          rounded-2xl

          bg-white/5
          border
          border-white/10

         
          "
        >
          <div
            className="
            w-8
            h-8
            sm:w-10
            sm:h-10

            rounded-full

            
            
            
            

            flex
            items-center
            justify-center

            font-semibold
            text-white

            
             bg-brand-600"
            aria-hidden
          >
            A
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">Admin</p>

            <p className="text-xs text-slate-400">Super Admin</p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={signOut}
          className="
          px-3 sm:px-5
          py-2 sm:py-2.5

          text-sm

          rounded-2xl

          bg-red-500/10
          border
          border-red-500/20

          text-red-300
          font-medium

          transition
          duration-300

          hover:bg-red-500/20
          hover:border-red-400/40
          hover:text-white
          
          "
        >
          <span className="hidden sm:inline">Logout</span>

          <span className="sm:hidden">Logout</span>
        </button>
      </div>
    </header>
  );
}
