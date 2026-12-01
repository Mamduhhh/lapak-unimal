"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  PackagePlus,
  ShoppingBag,
  User,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

export function Navbar({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/85 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm transition-transform group-hover:scale-105">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight leading-none">
                Lapak<span className="text-primary">Unimal</span>
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                Pasar Mahasiswa Malikussaleh
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === "/"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              Katalog Barang
            </Link>
            {user && (
              <Link
                href="/dashboard"
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname?.startsWith("/dashboard")
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Barang Saya
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {rightSlot}

          {!loading && user ? (
            <>
              <Button asChild size="sm" className="hidden sm:inline-flex gap-1.5">
                <Link href="/dashboard">
                  <PackagePlus className="h-4 w-4" />
                  Jual Barang
                </Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border bg-card px-2.5 py-1.5 text-sm font-medium transition hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                      {user.nama.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {user.nama.split(" ")[0]}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {user.nama}
                    </p>
                    <p className="text-xs font-normal text-muted-foreground truncate">
                      NIM {user.nim} • {user.fakultas}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                      Dashboard Barang Saya
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/" className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      Jelajahi Katalog
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      logout();
                    }}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar Akun
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : !loading ? (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="gap-1.5">
                <Link href="/login">
                  <LogIn className="h-4 w-4" />
                  <span>Masuk</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="gap-1.5">
                <Link href="/register">
                  <UserPlus className="h-4 w-4" />
                  <span className="hidden xs:inline">Daftar</span>
                  <span className="xs:hidden">Daftar</span>
                </Link>
              </Button>
            </div>
          ) : (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-muted" />
          )}
        </div>
      </div>
    </header>
  );
}
