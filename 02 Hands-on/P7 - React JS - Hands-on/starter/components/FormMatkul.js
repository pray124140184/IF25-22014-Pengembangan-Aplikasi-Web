"use client";

import { useState } from "react";

const API = "http://127.0.0.1:8000";
const KOSONG = { kode: "", nama: "", sks: "" };

function terjemahkan(d) {
  switch (d.type) {
    case "string_pattern_mismatch":
      return "Format harus IF25-22014 (IF + 2 digit + tanda hubung + 5 digit).";
    case "string_too_short":
      return `Minimal ${d.ctx?.min_length ?? 3} karakter.`;
    case "greater_than_equal":
      return `Minimal ${d.ctx?.ge}.`;
    case "less_than_equal":
      return `Maksimal ${d.ctx?.le}.`;
    case "int_parsing":
    case "int_type":
      return "Harus berupa angka bulat.";
    case "missing":
      return "Wajib diisi.";
    default:
      return d.msg;
  }
}

export default function FormMatkul({ onSukses }) {
  const [form, setForm] = useState(KOSONG);
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  function ubah(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  }

  async function kirim(e) {
    e.preventDefault();
    setErrors({});
    setPesan("");
    setLoading(true);

    // sks dikirim sebagai number supaya 422 muncul dari server,
    // bukan diblokir dulu oleh validasi HTML
    const body = {
      kode: form.kode.trim(),
      nama: form.nama.trim(),
      sks: form.sks === "" ? null : Number(form.sks),
    };

    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 201) {
        const baru = await res.json();
        setForm(KOSONG);
        setPesan(`"${baru.nama}" berhasil ditambahkan.`);
        onSukses?.();
        return;
      }

      const data = await res.json();

      // 422 -> pesan per kolom
      if (res.status === 422) {
        const peta = {};
        for (const d of data.detail) {
          peta[d.loc[d.loc.length - 1]] = terjemahkan(d);
        }
        setErrors(peta);
        return;
      }

      // 409 -> kode duplikat, bukan 422
      if (res.status === 409) {
        setErrors({ kode: data.detail });
        return;
      }

      setPesan(`Gagal (${res.status}).`);
    } catch {
      setPesan("Tidak bisa menghubungi server. Pastikan uvicorn jalan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={kirim} noValidate style={{ marginBottom: 20 }}>
      {["kode", "nama", "sks"].map((f) => (
        <div key={f} style={{ marginBottom: 10 }}>
          <label htmlFor={f} style={{ display: "block", fontSize: 13 }}>
            {f === "sks" ? "SKS" : f === "kode" ? "Kode" : "Nama"}
          </label>
          <input
            id={f}
            name={f}
            value={form[f]}
            onChange={ubah}
            type={f === "sks" ? "number" : "text"}
            placeholder={f === "kode" ? "IF25-22014" : ""}
            style={{
              borderColor: errors[f] ? "#c0392b" : "#ccc",
              borderWidth: 1,
              borderStyle: "solid",
              padding: 6,
              width: 280,
            }}
          />
          <div style={{ color: "#c0392b", fontSize: 12, minHeight: 16 }}>
            {errors[f]}
          </div>
        </div>
      ))}

      <button type="submit" disabled={loading}>
        {loading ? "Menyimpan…" : "Tambah"}
      </button>

      {pesan && <p style={{ color: "#2e7d32", fontSize: 13 }}>{pesan}</p>}
    </form>
  );
}
