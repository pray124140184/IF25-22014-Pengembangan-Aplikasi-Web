"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const A = 4;                        // digit terakhir NIM
const B = 8;                        // digit kedua dari belakang NIM
const JUMLAH_KARTU = 3 + (A % 3);   // 4
const BATAS_SKS = 20 + B;           // 28
const URL_MATKUL = "http://127.0.0.1:8000/matkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState("");
  const [diambil, setDiambil] = useState([]);
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  const [error, setError] = useState({});
  const [pesan, setPesan] = useState("");

  // TODO 3: ambil data + keadaan memuat dan gagal
  async function ambilData() {
    setMemuat(true);
    setGagal("");
    try {
      const res = await fetch(URL_MATKUL);
      if (!res.ok) throw new Error("server menjawab " + res.status);
      setMatkul(await res.json());
    } catch (e) {
      setGagal("Gagal memuat data. Pastikan server FastAPI berjalan. (" + e.message + ")");
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    ambilData();
  }, []);

  const totalSks = matkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((n, m) => n + m.sks, 0);

  // TODO 2: tombol Ambil + batas SKS
  function toggleAmbil(m) {
    setPesan("");
    if (diambil.includes(m.kode)) {
      setDiambil(diambil.filter((k) => k !== m.kode));
      return;
    }
    if (totalSks + m.sks > BATAS_SKS) {
      setPesan("Batas " + BATAS_SKS + " SKS terlampaui.");
      return;
    }
    setDiambil([...diambil, m.kode]);
  }

  // TODO 4: form terkendali + pesan 422 per kolom
  async function kirim(e) {
    e.preventDefault();
    setError({});
    setPesan("");

    const res = await fetch(URL_MATKUL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kode: form.kode,
        nama: form.nama,
        sks: Number(form.sks),
      }),
    });

    if (res.status === 422) {
      const data = await res.json();
      const peta = {};
      data.detail.forEach((d) => {
        peta[d.loc[d.loc.length - 1]] = d.msg;
      });
      setError(peta);
      return;
    }
    if (res.status === 409) {
      setPesan("Kode tersebut sudah dipakai.");
      return;
    }
    if (!res.ok) {
      setPesan("Gagal menyimpan (" + res.status + ").");
      return;
    }

    setForm({ kode: "", nama: "", sks: "" });
    ambilData();
  }

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <h1>Mata kuliah</h1>
      <p>
        Total SKS diambil: {totalSks} / {BATAS_SKS}
      </p>

      {memuat && <p>Memuat data…</p>}
      {gagal && <p style={{ color: "crimson" }}>{gagal}</p>}
      {pesan && <p style={{ color: "crimson" }}>{pesan}</p>}

      {/* TODO 1.2: 3 + (A mod 3) kartu dengan map dan key */}
      {matkul.slice(0, JUMLAH_KARTU).map((m) => {
        const dipilih = diambil.includes(m.kode);
        return (
          <div
            key={m.kode}
            style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}
          >
            <div style={{ flex: 1 }}>
              <KartuMatkul kode={m.kode} nama={m.nama} sks={m.sks} />
            </div>
            <button
              onClick={() => toggleAmbil(m)}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                border: "1px solid #1d4ed8",
                background: dipilih ? "#1d4ed8" : "transparent",
                color: dipilih ? "#fff" : "#1d4ed8",
                cursor: "pointer",
              }}
            >
              {dipilih ? "Lepas" : "Ambil"}
            </button>
          </div>
        );
      })}

      <form onSubmit={kirim} style={{ marginTop: 24 }}>
        <h2>Tambah mata kuliah</h2>

        <p>
          <input
            placeholder="Kode"
            value={form.kode}
            onChange={(e) => setForm({ ...form, kode: e.target.value })}
          />
          {error.kode && <span style={{ color: "crimson" }}> {error.kode}</span>}
        </p>

        <p>
          <input
            placeholder="Nama"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
          />
          {error.nama && <span style={{ color: "crimson" }}> {error.nama}</span>}
        </p>

        <p>
          <input
            placeholder="SKS"
            type="number"
            value={form.sks}
            onChange={(e) => setForm({ ...form, sks: e.target.value })}
          />
          {error.sks && <span style={{ color: "crimson" }}> {error.sks}</span>}
        </p>

        <button type="submit">Simpan</button>
      </form>
    </main>
  );
}
