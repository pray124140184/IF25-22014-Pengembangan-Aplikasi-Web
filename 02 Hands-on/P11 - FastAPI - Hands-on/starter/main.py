from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

A = 4
BATAS_BAWAAN = 5 + A


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    id: int


DATA: list[dict] = [
    {"id": 1, "kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"id": 2, "kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"id": 3, "kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"id": 4, "kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


@app.get("/")
def akar():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = BATAS_BAWAAN):
    hasil = DATA
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"].lower() == kode.lower():
            return m
    raise HTTPException(
        status_code=404,
        detail=f"Mata kuliah dengan kode {kode} tidak ditemukan",
    )


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}
