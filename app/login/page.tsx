"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Compass,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";

// กำหนดรหัสผ่าน Admin ตรงนี้
const ADMIN_PASSCODE = "admin1234";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("isAdminLoggedIn") === "true") {
      router.replace("/");
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    setTimeout(() => {
      if (password === ADMIN_PASSCODE) {
        localStorage.setItem("isAdminLoggedIn", "true");
        router.replace("/");
      } else {
        setErrorMsg("รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
        setLoading(false);
      }
    }, 300);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-stone-900">
      {/* 1. ภาพพื้นหลัง (ปรับความจางด้วย opacity-35 และซูมเล็กน้อยให้นุ่มนวล) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-35 scale-105 transition-transform duration-700"
        style={{ backgroundImage: "url('/login-bg.jpeg')" }}
      />

      {/* 2. เลเยอร์ไล่เฉดสีโทนอุ่นทับภาพพื้นหลัง ช่วยให้อ่านตัวอักษรได้ชัดเจน */}
      <div className="absolute inset-0 bg-gradient-to-br from-stone-950/75 via-amber-950/50 to-stone-900/80" />

      {/* 3. การ์ดฟอร์มเข้าสู่ระบบสไตล์กระจกฝ้า (Glassmorphism) */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/90 backdrop-blur-md shadow-2xl border border-white/50 p-8 sm:p-10">
        {/* ส่วนหัวและไอคอน */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-600/30">
            <Compass className="w-8 h-8" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Control Panel
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            TravelProject
          </h1>
          <p className="text-sm text-stone-500 mt-1.5">
            เข้าสู่ระบบเพื่อจัดการข้อมูลสถานที่ท่องเที่ยวและรีวิว
          </p>
        </div>

        {/* กล่องแจ้งเตือนเมื่อรหัสผ่านผิด */}
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5 animate-pulse">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ฟอร์มกรอกรหัสผ่าน */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
              รหัสผ่านผู้ดูแลระบบ
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="กรอกรหัสผ่าน Admin..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 bg-white/80 border border-stone-300 rounded-xl text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                title={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-amber-600/25 transition duration-200 active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบจัดการ"}
          </button>
        </form>

        {/* ข้อความด้านล่างการ์ด */}
        <div className="mt-8 pt-5 border-t border-stone-200/70 text-center">
          <p className="text-xs text-stone-400">
            Explore The City • ระบบจัดการข้อมูลหลังบ้าน
          </p>
        </div>
      </div>
    </div>
  );
}