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

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(m: MatkulIn):
    if any(item["kode"] == m.kode for item in DATA):
        raise HTTPException(
            status_code=409,
            detail=f"Mata kuliah dengan kode {m.kode} sudah ada",
        )
    next_id = max((item["id"] for item in DATA), default=0) + 1
    baru = {"id": next_id, **m.model_dump()}
    DATA.append(baru)
    return baru

@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, m: MatkulIn):
    idx = next(
        (i for i, item in enumerate(DATA) if item["kode"].lower() == kode.lower()),
        None,
    )
    if idx is None:
        raise HTTPException(
            status_code=404,
            detail=f"Mata kuliah dengan kode {kode} tidak ditemukan",
        )
    if any(item["kode"] == m.kode and i != idx for i, item in enumerate(DATA)):
        raise HTTPException(
            status_code=409,
            detail=f"Mata kuliah dengan kode {m.kode} sudah ada",
        )
    DATA[idx].update(m.model_dump())
    return DATA[idx]

@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    for idx, item in enumerate(DATA):
        if item["kode"] == kode:
            DATA.pop(idx)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

