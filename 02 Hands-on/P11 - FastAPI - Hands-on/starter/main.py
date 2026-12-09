from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="API KRS dengan PostgreSQL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

A = 4
BATAS_BAWAAN = 5 + A

DAFTAR_MATKUL = [
    {"kode": "IF101", "nama": "Algoritma dan Pemrograman", "sks": 3},
    {"kode": "IF102", "nama": "Struktur Data", "sks": 3},
    {"kode": "IF201", "nama": "Basis Data", "sks": 3},
    {"kode": "IF202", "nama": "Pemrograman Web", "sks": 3},
    {"kode": "IF301", "nama": "Kecerdasan Buatan", "sks": 3},
    {"kode": "IF302", "nama": "Jaringan Komputer", "sks": 2},
    {"kode": "IF401", "nama": "Proyek Perangkat Lunak", "sks": 4},
    {"kode": "IF402", "nama": "Keamanan Informasi", "sks": 2},
    {"kode": "IF501", "nama": "Magang", "sks": 4},
    {"kode": "IF502", "nama": "Skripsi", "sks": 6},
]

@app.get("/")
def akar():
    return {"pesan": "API KRS berjalan"}

@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = BATAS_BAWAAN):
    hasil = DAFTAR_MATKUL
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return {"batas": batas, "jumlah": len(hasil[:batas]), "data": hasil[:batas]}

@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DAFTAR_MATKUL:
        if m["kode"].lower() == kode.lower():
            return m
    raise HTTPException(
        status_code=404,
        detail=f"Mata kuliah dengan kode {kode} tidak ditemukan",
    )

@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}
