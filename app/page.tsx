"use client";
export const dynamic = "force-dynamic";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../src/lib/supabase";
import {
  CheckCircle,
  ChevronDown,
  Clock,
  Edit,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";

type LocationItem = {
  id: number;
  name: string;
  location: string;
  explain: string | null;
  category: string;
  date_time: string | null;
  image: string | null;
  phonenumber: string | null;
  latitude: number | null;
  longitude: number | null;
  average_rating: number | null;
  status: string;
  created_at?: string;
};

type ReviewItem = {
  id: number;
  location_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at?: string;
  locations?: {
    name: string;
  } | null;
};

const CATEGORIES = [
  "ร้านอาหาร",
  "วัด",
  "ห้างสรรพสินค้า",
  "คาเฟ่",
  "ตลาด",
];

export default function AdminDashboard() {
  const router = useRouter();

  const [authChecking, setAuthChecking] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string>("");

  const [activeTab, setActiveTab] = useState<"locations" | "reviews">("locations");
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  // เก็บ ID ของแถวที่กำลังเปิดเมนูเลือก อนุมัติ / ไม่อนุมัติ
  const [openStatusMenuId, setOpenStatusMenuId] = useState<number | null>(null);

  // Modal เพิ่ม / แก้ไข Location
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<LocationItem | null>(null);
  const [savingLoc, setSavingLoc] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [locForm, setLocForm] = useState({
    name: "",
    location: "",
    explain: "",
    category: "ร้านอาหาร",
    date_time: "Mon-Sun: 8AM - 6PM",
    phonenumber: "",
    latitude: "",
    longitude: "",
    status: "approved",
    image: "",
  });

  // Modal แก้ไข Review
  const [revModalOpen, setRevModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);
  const [savingRev, setSavingRev] = useState(false);
  const [revForm, setRevForm] = useState({
    reviewer_name: "",
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    const loggedIn = localStorage.getItem("isAdminLoggedIn");
    if (loggedIn !== "true") {
      router.replace("/login");
      return;
    }

    setAdminEmail("Admin");
    setAuthChecking(false);
    fetchAllData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    router.replace("/login");
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [locRes, revRes] = await Promise.all([
        supabase.from("locations").select("*").order("id", { ascending: false }),
        supabase
          .from("reviews")
          .select("*, locations(name)")
          .order("id", { ascending: false }),
      ]);

      if (locRes.error) throw locRes.error;
      if (revRes.error) throw revRes.error;

      setLocations(locRes.data || []);
      setReviews(revRes.data || []);
    } catch (err: any) {
      alert("โหลดข้อมูลไม่สำเร็จ: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // ฟังก์ชันจัดการตาราง LOCATIONS
  // ==========================================

  const openAddLocationModal = () => {
    setEditingLocation(null);
    setImageFile(null);
    setLocForm({
      name: "",
      location: "",
      explain: "",
      category: "ร้านอาหาร",
      date_time: "Mon-Sun: 8AM - 6PM",
      phonenumber: "",
      latitude: "",
      longitude: "",
      status: "approved",
      image: "",
    });
    setLocModalOpen(true);
  };

  const openEditLocationModal = (item: LocationItem) => {
    setEditingLocation(item);
    setImageFile(null);
    setLocForm({
      name: item.name || "",
      location: item.location || "",
      explain: item.explain || "",
      category: item.category || "ร้านอาหาร",
      date_time: item.date_time || "",
      phonenumber: item.phonenumber || "",
      latitude: item.latitude !== null ? String(item.latitude) : "",
      longitude: item.longitude !== null ? String(item.longitude) : "",
      status: item.status || "pending",
      image: item.image || "",
    });
    setLocModalOpen(true);
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locForm.name.trim() || !locForm.location.trim()) {
      alert("กรุณากรอกชื่อสถานที่และที่ตั้ง");
      return;
    }

    setSavingLoc(true);
    try {
      let imageUrl = locForm.image;

      if (imageFile) {
        const ext = imageFile.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
        const filePath = `places/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("imagelocations")
          .upload(filePath, imageFile, {
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("imagelocations")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const payload = {
        name: locForm.name.trim(),
        location: locForm.location.trim(),
        explain: locForm.explain.trim() || null,
        category: locForm.category,
        date_time: locForm.date_time.trim() || null,
        phonenumber: locForm.phonenumber.trim() || null,
        latitude: locForm.latitude ? parseFloat(locForm.latitude) : null,
        longitude: locForm.longitude ? parseFloat(locForm.longitude) : null,
        status: locForm.status,
        image: imageUrl || null,
      };

      if (editingLocation) {
        const { data, error } = await supabase
          .from("locations")
          .update(payload)
          .eq("id", editingLocation.id)
          .select();
        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("ไม่มีสิทธิ์แก้ไขข้อมูล (กรุณาเปิด RLS Policy UPDATE ใน Supabase)");
        }
      } else {
        const { error } = await supabase
          .from("locations")
          .insert({ ...payload, average_rating: 0 });
        if (error) throw error;
      }

      setLocModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      alert("บันทึกสถานที่ผิดพลาด: " + err.message);
    } finally {
      setSavingLoc(false);
    }
  };

  // เปลี่ยนสถานะเป็น approved หรือ rejected จากเมนูตัวเลือก
  const handleSelectStatus = async (
    id: number,
    newStatus: "approved" | "rejected"
  ) => {
    setOpenStatusMenuId(null);
    try {
      const { data, error } = await supabase
        .from("locations")
        .update({ status: newStatus })
        .eq("id", id)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        alert("เปลี่ยนสถานะไม่สำเร็จ: กรุณาตรวจสอบสิทธิ์ RLS Policy ใน Supabase");
        return;
      }

      await fetchAllData();
    } catch (err: any) {
      alert("เปลี่ยนสถานะไม่สำเร็จ: " + err.message);
    }
  };

  const handleDeleteLocation = async (item: LocationItem) => {
    if (!confirm(`ต้องการลบสถานที่ "${item.name}" และรีวิวที่เกี่ยวข้องทั้งหมดใช่หรือไม่?`)) {
      return;
    }

    try {
      await supabase.from("reviews").delete().eq("location_id", item.id);

      const { error } = await supabase
        .from("locations")
        .delete()
        .eq("id", item.id);

      if (error) throw error;
      await fetchAllData();
    } catch (err: any) {
      alert("ลบสถานที่ผิดพลาด: " + err.message);
    }
  };

  // ==========================================
  // ฟังก์ชันจัดการตาราง REVIEWS
  // ==========================================

  const recalculateLocationRating = async (locationId: number) => {
    const { data } = await supabase
      .from("reviews")
      .select("rating")
      .eq("location_id", locationId);

    const avg =
      data && data.length > 0
        ? Number(
            (
              data.reduce((sum, r) => sum + Number(r.rating), 0) / data.length
            ).toFixed(1)
          )
        : 0;

    await supabase
      .from("locations")
      .update({ average_rating: avg })
      .eq("id", locationId);
  };

  const openEditReviewModal = (rev: ReviewItem) => {
    setEditingReview(rev);
    setRevForm({
      reviewer_name: rev.reviewer_name || "",
      rating: rev.rating || 5,
      comment: rev.comment || "",
    });
    setRevModalOpen(true);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;

    setSavingRev(true);
    try {
      const { error } = await supabase
        .from("reviews")
        .update({
          reviewer_name: revForm.reviewer_name.trim(),
          rating: Number(revForm.rating),
          comment: revForm.comment.trim(),
        })
        .eq("id", editingReview.id);

      if (error) throw error;

      await recalculateLocationRating(editingReview.location_id);
      setRevModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      alert("แก้ไขรีวิวผิดพลาด: " + err.message);
    } finally {
      setSavingRev(false);
    }
  };

  const handleDeleteReview = async (rev: ReviewItem) => {
    if (!confirm(`ต้องการลบรีวิวของ "${rev.reviewer_name}" ใช่หรือไม่?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", rev.id);

      if (error) throw error;

      await recalculateLocationRating(rev.location_id);
      await fetchAllData();
    } catch (err: any) {
      alert("ลบรีวิวผิดพลาด: " + err.message);
    }
  };

  // ==========================================
  // กรองข้อมูลสำหรับแสดงผล
  // ==========================================

  const filteredLocations = locations.filter((item) => {
    const matchSearch =
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.explain?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus =
      statusFilter === "all" ? true : item.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const filteredReviews = reviews.filter((rev) => {
    const placeName =
      rev.locations?.name ||
      locations.find((l) => l.id === rev.location_id)?.name ||
      "";
    return (
      rev.reviewer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rev.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      placeName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const pendingCount = locations.filter((l) => l.status === "pending").length;

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        กำลังตรวจสอบสิทธิ์ Admin...
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800"
      onClick={() => setOpenStatusMenuId(null)}
    >
      {/* แถบเมนูด้านบน */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              TP
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                TravelProject Admin
              </h1>
              <p className="text-xs text-slate-500">
                ผู้ใช้งาน: {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAllData}
              className="text-sm px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 transition"
            >
              รีเฟรชข้อมูล
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* การ์ดสรุปภาพรวม */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">สถานที่ทั้งหมด</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {locations.length} แห่ง
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">รออนุมัติ (Pending)</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {pendingCount} แห่ง
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">รีวิวทั้งหมด</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {reviews.length} รายการ
            </p>
          </div>
        </div>

        {/* แถบเลือกตาราง + ค้นหา + ปุ่มเพิ่ม */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("locations")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "locations"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <MapPin className="w-4 h-4" />
              ตาราง locations ({locations.length})
            </button>

            <button
              onClick={() => setActiveTab("reviews")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "reviews"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              ตาราง reviews ({reviews.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหาชื่อ, ที่ตั้ง, รายละเอียด..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {activeTab === "locations" && (
              <>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">สถานะทั้งหมด</option>
                  <option value="pending">รออนุมัติ (Pending)</option>
                  <option value="approved">อนุมัติแล้ว (Approved)</option>
                  <option value="rejected">ไม่อนุมัติ (Rejected)</option>
                </select>

                <button
                  onClick={openAddLocationModal}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                >
                  <Plus className="w-4 h-4" />
                  เพิ่มสถานที่
                </button>
              </>
            )}
          </div>
        </div>

        {/* เนื้อหาตาราง */}
        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-slate-500 border border-slate-200">
            กำลังโหลดข้อมูลจาก Supabase...
          </div>
        ) : activeTab === "locations" ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-visible">
            <div className="overflow-x-auto pb-16">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase text-slate-600">
                    <th className="p-4">รูปภาพ</th>
                    <th className="p-4">ชื่อสถานที่ / ที่ตั้ง / รายละเอียด</th>
                    <th className="p-4">หมวดหมู่</th>
                    <th className="p-4">เวลาเปิด-ปิด / เบอร์โทร</th>
                    <th className="p-4">คะแนน</th>
                    <th className="p-4">สถานะ</th>
                    <th className="p-4 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredLocations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        ไม่พบข้อมูลสถานที่
                      </td>
                    </tr>
                  ) : (
                    filteredLocations.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-4">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-12 object-cover rounded-lg border border-slate-200"
                            />
                          ) : (
                            <div className="w-16 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-xs text-slate-400">
                              ไม่มีรูป
                            </div>
                          )}
                        </td>
                        <td className="p-4 max-w-xs">
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {item.location}
                          </p>
                          {item.explain && (
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                              {item.explain}
                            </p>
                          )}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-slate-600">
                          <p>{item.date_time || "-"}</p>
                          <p className="text-slate-400 mt-0.5">
                            {item.phonenumber || "-"}
                          </p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1 font-semibold text-amber-600">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            {Number(item.average_rating ?? 0).toFixed(1)}
                          </div>
                        </td>
                        <td className="p-4">
                          {/* ปุ่มสถานะ + เมนูตัวเลือก อนุมัติ / ไม่อนุมัติ */}
                          <div
                            className="relative inline-block"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenStatusMenuId(
                                  openStatusMenuId === item.id ? null : item.id
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                item.status === "approved"
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                  : item.status === "rejected"
                                  ? "bg-red-100 text-red-700 hover:bg-red-200"
                                  : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                              }`}
                            >
                              {item.status === "approved" ? (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  อนุมัติแล้ว (Approved)
                                </>
                              ) : item.status === "rejected" ? (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  ไม่อนุมัติ (Rejected)
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3.5 h-3.5" />
                                  Pending (กดอนุมัติ)
                                </>
                              )}
                              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
                            </button>

                            {openStatusMenuId === item.id && (
                              <div className="absolute left-0 mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectStatus(item.id, "approved")
                                  }
                                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 transition"
                                >
                                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                                  อนุมัติ
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectStatus(item.id, "rejected")
                                  }
                                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition"
                                >
                                  <XCircle className="w-4 h-4 text-red-600" />
                                  ไม่อนุมัติ
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditLocationModal(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="แก้ไข"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteLocation(item)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="ลบ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="p-4">สถานที่</th>
                  <th className="p-4">ชื่อผู้รีวิว</th>
                  <th className="p-4">คะแนน</th>
                  <th className="p-4">ความคิดเห็น</th>
                  <th className="p-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredReviews.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      ไม่พบข้อมูลรีวิว
                    </td>
                  </tr>
                ) : (
                  filteredReviews.map((rev) => {
                    const placeName =
                      rev.locations?.name ||
                      locations.find((l) => l.id === rev.location_id)?.name ||
                      `ID: ${rev.location_id}`;

                    return (
                      <tr key={rev.id} className="hover:bg-slate-50">
                        <td className="p-4 font-semibold text-slate-900">
                          {placeName}
                        </td>
                        <td className="p-4 text-slate-700">
                          {rev.reviewer_name}
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                            ★ {rev.rating}/5
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 max-w-md">
                          <p className="line-clamp-2">{rev.comment}</p>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditReviewModal(rev)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="แก้ไขรีวิว"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteReview(rev)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="ลบรีวิว"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* MODAL เพิ่ม / แก้ไข LOCATION */}
      {locModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {editingLocation ? "แก้ไขข้อมูลสถานที่" : "เพิ่มสถานที่ใหม่"}
              </h2>
              <button
                onClick={() => setLocModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLocation} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">ชื่อสถานที่ *</label>
                <input
                  type="text"
                  required
                  value={locForm.name}
                  onChange={(e) =>
                    setLocForm({ ...locForm, name: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">ที่ตั้ง / จังหวัด *</label>
                <input
                  type="text"
                  required
                  value={locForm.location}
                  onChange={(e) =>
                    setLocForm({ ...locForm, location: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">รายละเอียดสถานที่</label>
                <textarea
                  rows={3}
                  placeholder="เช่น บรรยากาศดี เมนูแนะนำ ที่จอดรถ หรือข้อมูลเพิ่มเติม..."
                  value={locForm.explain}
                  onChange={(e) =>
                    setLocForm({ ...locForm, explain: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">หมวดหมู่</label>
                  <select
                    value={locForm.category}
                    onChange={(e) =>
                      setLocForm({ ...locForm, category: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">สถานะ</label>
                  <select
                    value={locForm.status}
                    onChange={(e) =>
                      setLocForm({ ...locForm, status: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                  >
                    <option value="approved">Approved (อนุมัติ)</option>
                    <option value="pending">Pending (รออนุมัติ)</option>
                    <option value="rejected">Rejected (ไม่อนุมัติ)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    เวลาเปิด-ปิด (AM/PM)
                  </label>
                  <input
                    type="text"
                    placeholder="Mon-Sun: 8AM - 6PM"
                    value={locForm.date_time}
                    onChange={(e) =>
                      setLocForm({ ...locForm, date_time: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">เบอร์โทรศัพท์</label>
                  <input
                    type="text"
                    placeholder="02-123-4567"
                    value={locForm.phonenumber}
                    onChange={(e) =>
                      setLocForm({ ...locForm, phonenumber: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={locForm.latitude}
                    onChange={(e) =>
                      setLocForm({ ...locForm, latitude: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={locForm.longitude}
                    onChange={(e) =>
                      setLocForm({ ...locForm, longitude: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  อัปโหลดรูปภาพใหม่ (หรือใช้รูปเดิม)
                </label>
                <label className="flex items-center justify-center gap-2 border border-dashed border-blue-400 bg-blue-50/50 rounded-lg p-3 cursor-pointer hover:bg-blue-50">
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-600 font-medium">
                    {imageFile ? imageFile.name : "เลือกไฟล์รูปภาพ (.jpg, .png)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setLocModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingLoc}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingLoc ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL แก้ไข REVIEW */}
      {revModalOpen && editingReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">แก้ไขรีวิว</h2>
              <button
                onClick={() => setRevModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">ชื่อผู้รีวิว</label>
                <input
                  type="text"
                  required
                  value={revForm.reviewer_name}
                  onChange={(e) =>
                    setRevForm({ ...revForm, reviewer_name: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">คะแนน (1 - 5)</label>
                <select
                  value={revForm.rating}
                  onChange={(e) =>
                    setRevForm({ ...revForm, rating: Number(e.target.value) })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  {[5, 4, 3, 2, 1].map((num) => (
                    <option key={num} value={num}>
                      {num} ดาว
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">ความคิดเห็น</label>
                <textarea
                  rows={3}
                  required
                  value={revForm.comment}
                  onChange={(e) =>
                    setRevForm({ ...revForm, comment: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setRevModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingRev}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingRev ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}