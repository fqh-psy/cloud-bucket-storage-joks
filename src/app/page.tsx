"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/supabase";
import {
  Cloud,
  Folder,
  FolderPlus,
  File,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  Upload,
  Search,
  Trash2,
  Plus,
  HardDrive,
} from "lucide-react";

type StoredFile = {
  id: number;
  name: string;
  size: number;
  folder: string;
};

type Bucket = {
  id: number;
  name: string;
  folders: string[];
  files: StoredFile[];
};

const initialBuckets: Bucket[] = [
  {
    id: 1,
    name: "bucket-akademik",
    folders: [
      "Data_Mahasiswa",
      "Data_Nilai",
      "Kartu_Rencana_Studi",
      "Transkrip_Nilai",
    ],
    files: [
      {
        id: 1,
        name: "Data_Mahasiswa.xlsx",
        size: 250000,
        folder: "Data_Mahasiswa",
      },
      { id: 2, name: "Data_Nilai.pdf", size: 350000, folder: "Data_Nilai" },
      {
        id: 3,
        name: "Transkrip_Nilai.docx",
        size: 180000,
        folder: "Transkrip_Nilai",
      },
    ],
  },
  {
    id: 2,
    name: "bucket-dosen",
    folders: ["Data_Dosen", "RPS", "Materi_Pengajaran"],
    files: [
      { id: 4, name: "Data_Dosen.xlsx", size: 220000, folder: "Data_Dosen" },
      { id: 5, name: "RPS_Semester.pdf", size: 450000, folder: "RPS" },
      {
        id: 6,
        name: "Materi_Dosen.docx",
        size: 180000,
        folder: "Materi_Pengajaran",
      },
    ],
  },
  {
    id: 3,
    name: "bucket-materi",
    folders: ["Materi_Kuliah", "Presentasi", "Modul"],
    files: [
      {
        id: 7,
        name: "Materi_Cloud_Computing.pdf",
        size: 550000,
        folder: "Materi_Kuliah",
      },
      { id: 8, name: "Presentasi_SI.pptx", size: 700000, folder: "Presentasi" },
      { id: 9, name: "Modul_Pemrograman.pdf", size: 420000, folder: "Modul" },
    ],
  },
  {
    id: 4,
    name: "bucket-administrasi",
    folders: ["Surat", "Keuangan", "Dokumen_Kampus"],
    files: [
      { id: 10, name: "Surat_Keterangan.pdf", size: 200000, folder: "Surat" },
      {
        id: 11,
        name: "Laporan_Keuangan.xlsx",
        size: 320000,
        folder: "Keuangan",
      },
      {
        id: 12,
        name: "Dokumen_Kampus.docx",
        size: 190000,
        folder: "Dokumen_Kampus",
      },
    ],
  },
  {
    id: 5,
    name: "bucket-arsip",
    folders: ["Arsip_Akademik", "Arsip_Dosen", "Arsip_Lainnya"],
    files: [
      {
        id: 13,
        name: "Arsip_Akademik.pdf",
        size: 400000,
        folder: "Arsip_Akademik",
      },
      { id: 14, name: "Arsip_Dosen.docx", size: 210000, folder: "Arsip_Dosen" },
      {
        id: 15,
        name: "Arsip_Lainnya.jpg",
        size: 300000,
        folder: "Arsip_Lainnya",
      },
    ],
  },
];

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B";
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const getFileIcon = (name: string) => {
  const extension = name.split(".").pop()?.toLowerCase();

  if (["xlsx", "xls", "csv"].includes(extension || "")) return FileSpreadsheet;
  if (["jpg", "jpeg", "png"].includes(extension || "")) return FileImage;
  if (["zip", "rar"].includes(extension || "")) return FileArchive;
  if (["pdf", "doc", "docx"].includes(extension || "")) return FileText;

  return File;
};

export default function Home() {
  const [buckets, setBuckets] = useState(initialBuckets);
  const [selectedBucketId, setSelectedBucketId] = useState(1);
  const [selectedFolder, setSelectedFolder] = useState("");
  const [search, setSearch] = useState("");
  const [nextId, setNextId] = useState(20);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // CEK KONEKSI SUPABASE
  useEffect(() => {
    async function checkConnection() {
      const { data, error } = await supabase.from("app_buckets").select("*");

      if (error) {
        console.error("Koneksi gagal:", error.message);
        return;
      }

      console.log("Koneksi Supabase berhasil!");
      console.log("Data bucket:", data);
    }

    checkConnection();
  }, []);

  const selectedBucket = buckets.find(
    (bucket) => bucket.id === selectedBucketId,
  );

  const totalFiles = buckets.reduce(
    (total, bucket) => total + bucket.files.length,
    0,
  );

  const totalStorage = buckets.reduce(
    (total, bucket) =>
      total + bucket.files.reduce((sum, file) => sum + file.size, 0),
    0,
  );

  const visibleFiles = useMemo(() => {
    if (!selectedBucket) return [];

    return selectedBucket.files.filter((file) => {
      const matchesSearch = file.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFolder = selectedFolder
        ? file.folder === selectedFolder
        : true;

      return matchesSearch && matchesFolder;
    });
  }, [selectedBucket, search, selectedFolder]);

  // BUAT BUCKET
  const createBucket = () => {
    const name = window.prompt("Masukkan nama bucket:");
    if (!name?.trim()) return;

    const cleanName = name.trim().toLowerCase().replace(/\s+/g, "-");

    if (buckets.some((bucket) => bucket.name === cleanName)) {
      alert("Nama bucket sudah digunakan!");
      return;
    }

    const newBucket: Bucket = {
      id: nextId,
      name: cleanName,
      folders: [],
      files: [],
    };

    setBuckets((prev) => [...prev, newBucket]);
    setSelectedBucketId(nextId);
    setSelectedFolder("");
    setNextId((prev) => prev + 1);
  };

  // BUAT FOLDER
  const createFolder = () => {
    if (!selectedBucket) return;

    const name = window.prompt("Masukkan nama folder:");
    if (!name?.trim()) return;

    if (selectedBucket.folders.includes(name.trim())) {
      alert("Folder sudah tersedia!");
      return;
    }

    setBuckets((prev) =>
      prev.map((bucket) =>
        bucket.id === selectedBucketId
          ? { ...bucket, folders: [...bucket.folders, name.trim()] }
          : bucket,
      ),
    );

    setSelectedFolder(name.trim());
  };

  // UPLOAD FILE KE SUPABASE STORAGE
  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList || !selectedBucket || uploading) return;

    const allowedExtensions = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png"];
    const selectedFiles = Array.from(fileList);

    const validFiles = selectedFiles.filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return allowedExtensions.includes(extension || "");
    });

    if (validFiles.length !== selectedFiles.length) {
      alert(
        "Beberapa file ditolak. Format harus PDF, DOCX, XLSX, JPG, atau PNG.",
      );
    }

    if (validFiles.length === 0) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);

    let successCount = 0;
    let failedCount = 0;

    try {
      for (const file of validFiles) {
        const safeName = file.name.replace(/[^\w.-]/g, "_");

        const filePath = `${selectedBucket.name}/${selectedFolder || "root"}/${Date.now()}-${safeName}`;

        const { data, error } = await supabase.storage
          .from("cloud-files")
          .upload(filePath, file);

        if (error) {
          console.error("Upload gagal:", file.name, error.message);
          failedCount++;
          continue;
        }

        console.log("Upload berhasil:", data);

        const newFile: StoredFile = {
          id: nextId + successCount,
          name: file.name,
          size: file.size,
          folder: selectedFolder,
        };

        setBuckets((prev) =>
          prev.map((bucket) =>
            bucket.id === selectedBucketId
              ? {
                  ...bucket,
                  files: [...bucket.files, newFile],
                }
              : bucket,
          ),
        );

        successCount++;
      }

      setNextId((prev) => prev + successCount);

      alert(
        `${successCount} file berhasil diunggah ke Supabase Storage. ${failedCount} file gagal.`,
      );
    } catch (error) {
      console.error("Terjadi kesalahan upload:", error);
      alert("Terjadi kesalahan saat mengunggah file.");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // HAPUS BUCKET
  const deleteBucket = () => {
    if (!selectedBucket) return;

    if (buckets.length <= 5) {
      alert("Minimal harus tersedia 5 bucket sesuai ketentuan UAS.");
      return;
    }

    const confirmed = window.confirm(
      `Yakin ingin menghapus ${selectedBucket.name}?`,
    );

    if (!confirmed) return;

    const remaining = buckets.filter(
      (bucket) => bucket.id !== selectedBucketId,
    );

    setBuckets(remaining);
    setSelectedBucketId(remaining[0].id);
    setSelectedFolder("");
  };

  // HAPUS FILE DARI TAMPILAN
  const deleteFile = (fileId: number) => {
    setBuckets((prev) =>
      prev.map((bucket) =>
        bucket.id === selectedBucketId
          ? {
              ...bucket,
              files: bucket.files.filter((file) => file.id !== fileId),
            }
          : bucket,
      ),
    );
  };

  return (
    <div className="flex min-h-screen bg-[#eef2f1] text-slate-800">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="rounded-xl bg-emerald-700 p-2 text-white">
            <Cloud size={24} />
          </div>

          <div>
            <h1 className="font-bold text-slate-800">Bucket Storage</h1>
            <p className="text-xs text-slate-400">Cloud File Management</p>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">My Buckets</h2>
            <span className="text-xs text-slate-400">
              {buckets.length} Bucket
            </span>
          </div>

          <button
            onClick={createBucket}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Plus size={16} />
            Buat Bucket
          </button>

          <div className="mt-5 space-y-2">
            {buckets.map((bucket) => (
              <button
                key={bucket.id}
                onClick={() => {
                  setSelectedBucketId(bucket.id);
                  setSelectedFolder("");
                  setSearch("");
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition ${
                  selectedBucketId === bucket.id
                    ? "bg-emerald-50 font-semibold text-emerald-800"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Folder size={17} />
                  {bucket.name}
                </span>

                <span className="text-xs text-slate-400">
                  {bucket.files.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto border-t border-slate-100 p-5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <HardDrive size={15} />
            Total terpakai: {formatBytes(totalStorage)}
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Dari {buckets.length} bucket
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-64 min-h-screen flex-1">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h2 className="text-lg font-bold">Cloud File Manager</h2>
            <p className="text-xs text-slate-400">
              Kelola penyimpanan dokumen institusi pendidikan
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Public Storage
            </div>
          </div>
        </header>

        <div className="space-y-6 p-8">
          {selectedBucket && (
            <>
              {/* BUCKET HEADER */}
              <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>My Buckets</span>
                    <span>/</span>
                    <span className="font-semibold text-emerald-700">
                      {selectedBucket.name}
                    </span>
                  </div>

                  <h1 className="mt-2 text-2xl font-bold">
                    {selectedBucket.name}
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Kelola folder dan dokumen dalam bucket ini.
                  </p>
                </div>

                <button
                  onClick={deleteBucket}
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Hapus Bucket
                </button>
              </section>

              {/* TOOLBAR */}
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="relative min-w-48 flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama file..."
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-600"
                  />
                </div>

                <button
                  onClick={createFolder}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  <FolderPlus size={17} />
                  Folder Baru
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  <Upload size={17} />
                  {uploading ? "Mengunggah..." : "Unggah File"}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => uploadFiles(e.target.files)}
                />
              </section>

              {/* FOLDER SECTION */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-slate-700">Folder</h3>

                  <span className="text-xs text-slate-400">
                    {selectedBucket.folders.length} Folder
                  </span>
                </div>

                {selectedBucket.folders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-400">
                    Belum ada folder. Silakan buat folder baru.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {selectedBucket.folders.map((folder) => (
                      <button
                        key={folder}
                        onClick={() =>
                          setSelectedFolder(
                            selectedFolder === folder ? "" : folder,
                          )
                        }
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                          selectedFolder === folder
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-slate-200 bg-white hover:border-emerald-300"
                        }`}
                      >
                        <Folder
                          size={25}
                          className="shrink-0 text-emerald-600"
                        />

                        <span className="truncate text-sm font-medium">
                          {folder}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* FILE SECTION */}
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-700">
                      {selectedFolder || "Semua File"}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {visibleFiles.length} dokumen ditemukan
                    </p>
                  </div>

                  {selectedFolder && (
                    <button
                      onClick={() => setSelectedFolder("")}
                      className="text-xs font-medium text-emerald-700 hover:underline"
                    >
                      Tampilkan semua file
                    </button>
                  )}
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {visibleFiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                      <div className="rounded-full bg-emerald-50 p-4 text-emerald-600">
                        <File size={30} />
                      </div>

                      <h4 className="mt-4 font-semibold text-slate-700">
                        File tidak ditemukan
                      </h4>

                      <p className="mt-1 text-sm text-slate-400">
                        Unggah file atau ubah kata kunci pencarian.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {visibleFiles.map((file) => {
                        const Icon = getFileIcon(file.name);

                        return (
                          <div
                            key={file.id}
                            className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                                <Icon size={21} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-700">
                                  {file.name}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {file.folder || "Root"} ·{" "}
                                  {formatBytes(file.size)}
                                </p>
                              </div>
                            </div>

                            <button
                              onClick={() => deleteFile(file.id)}
                              title="Hapus file"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              {/* FOOTER */}
              <section className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
                <span>Total {totalFiles} file di seluruh bucket</span>
                <span>Bucket Storage Management</span>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
