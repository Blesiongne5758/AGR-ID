# -*- coding: utf-8 -*-
"""AGR.BIZ.ID - Security Scanner & Catalog Ingestion Engine.

Memindai berkas katalog yang diunggah oleh penjual ke AI Assistant untuk
mendeteksi skrip berbahaya, exploit, shell code, XSS, formula injection,
sebelum memproses daftar produk ke dalam katalog penjualan.
"""
import csv
import io
import json
import re

MAX_CATALOG_BYTES = 2 * 1024 * 1024  # 2 MB

# Deteksi header file biner berbahaya (Executable, ELF, Archive dengan macro/script)
DANGEROUS_MAGIC_HEADERS = [
    (b"MZ", "Executable Windows (.exe / .dll / .bat)"),
    (b"\x7fELF", "Linux ELF Binary"),
    (b"\xca\xfe\xba\xbe", "Java Class / Mach-O Binary"),
    (b"#!", "Shell Script / Shebang Header"),
]

# Pola regex untuk skrip jahat, XSS, dan injeksi kode
DANGEROUS_PATTERNS = [
    (re.compile(r"<\s*script\b", re.IGNORECASE), "Tag <script> terdeteksi"),
    (re.compile(r"javascript\s*:", re.IGNORECASE), "URI skrip javascript: terdeteksi"),
    (re.compile(r"vbscript\s*:", re.IGNORECASE), "URI skrip vbscript: terdeteksi"),
    (re.compile(r"data\s*:\s*text\/html", re.IGNORECASE), "Data URI HTML payload terdeteksi"),
    (re.compile(r"<\s*iframe\b", re.IGNORECASE), "Tag <iframe> terdeteksi"),
    (re.compile(r"<\s*object\b", re.IGNORECASE), "Tag <object> terdeteksi"),
    (re.compile(r"<\s*embed\b", re.IGNORECASE), "Tag <embed> terdeteksi"),
    (re.compile(r"<\s*applet\b", re.IGNORECASE), "Tag <applet> terdeteksi"),
    (re.compile(r"on\w+\s*=", re.IGNORECASE), "Event handler HTML (onload/onerror/onclick) terdeteksi"),
    (re.compile(r"<\?php", re.IGNORECASE), "Kode PHP (<?php) terdeteksi"),
    (re.compile(r"<\?=", re.IGNORECASE), "Short tag PHP (<?=) terdeteksi"),
    (re.compile(r"<%", re.IGNORECASE), "Tag template server (<%) terdeteksi"),
    (re.compile(r"\b(eval|passthru|exec|system|shell_exec|popen|proc_open)\s*\(", re.IGNORECASE), "Fungsi eksekusi perintah sistem terdeteksi"),
    (re.compile(r"(cmd\.exe|/bin/sh|/bin/bash|powershell)", re.IGNORECASE), "Referensi shell sistem terdeteksi"),
    (re.compile(r"(__import__|subprocess\.|os\.system)", re.IGNORECASE), "Injeksi modul Python terdeteksi"),
    (re.compile(r"^[=+\-@|]\s*(cmd|mshta|calc|powershell|certutil)\b", re.IGNORECASE | re.MULTILINE), "Injeksi formula spreadsheet (DDE) terdeteksi"),
]

ALLOWED_EXTENSIONS = {".csv", ".tsv", ".txt", ".json"}
VALID_CATEGORIES = {"pertanian": "Pertanian", "perkebunan": "Perkebunan", "perikanan": "Perikanan", "peternakan": "Peternakan"}


def scan_file_security(file_bytes: bytes, filename: str) -> dict:
    """Memindai berkas secara mendalam untuk memastikan bebas dari malware/script berbahaya."""
    if not file_bytes:
        return {"safe": False, "reason": "Berkas kosong."}

    if len(file_bytes) > MAX_CATALOG_BYTES:
        return {"safe": False, "reason": f"Ukuran berkas melebihi batas maksimum ({MAX_CATALOG_BYTES // (1024*1024)} MB)."}

    # 1. Validasi ekstensi
    fname = (filename or "").lower().strip()
    if not any(fname.endswith(ext) for ext in ALLOWED_EXTENSIONS):
        return {"safe": False, "reason": "Format berkas tidak diizinkan. Gunakan berkas .csv atau .json."}

    # 2. Cek magic bytes biner
    prefix = file_bytes[:8]
    for magic, desc in DANGEROUS_MAGIC_HEADERS:
        if prefix.startswith(magic):
            return {"safe": False, "reason": f"Berkas biner/executable ditolak: {desc}."}

    # 3. Cek null bytes (indikasi binary payload tersembunyi)
    if b"\x00" in file_bytes:
        return {"safe": False, "reason": "Berkas mengandung byte biner tersembunyi (null bytes)."}

    # 4. Decode teks (UTF-8 aman)
    try:
        text = file_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        try:
            text = file_bytes.decode("latin-1")
        except Exception:
            return {"safe": False, "reason": "Pengkodean karakter berkas tidak valid atau rusak."}

    # 5. Pindai pola kode/skrip berbahaya
    for pattern, warning in DANGEROUS_PATTERNS:
        match = pattern.search(text)
        if match:
            matched_snippet = text[max(0, match.start() - 10): min(len(text), match.end() + 15)]
            return {
                "safe": False,
                "reason": f"Ancaman keamanan: {warning} pada fragmen: '{matched_snippet.strip()}'.",
                "threat": warning
            }

    return {"safe": True, "text": text}


def sanitize_str(val: str, max_len: int = 500) -> str:
    """Membersihkan string dari karakter kontrol dan tag HTML."""
    if val is None:
        return ""
    s = str(val).strip()
    # Hapus tag HTML
    s = re.sub(r"<[^>]*>", "", s)
    # Hapus karakter kontrol ASCII kecuali newline
    s = "".join(ch for ch in s if ch == "\n" or (ch >= " " and ord(ch) != 127))
    return s[:max_len].strip()


def parse_catalog_data(text: str) -> dict:
    """Membaca isi teks aman dan memvalidasi baris-baris produk katalog."""
    items = []
    errors = []

    text = text.strip()
    if text.startswith("[") or text.startswith("{"):
        # Format JSON
        try:
            raw_data = json.loads(text)
            if isinstance(raw_data, dict):
                raw_data = raw_data.get("products") or raw_data.get("katalog") or [raw_data]
            if not isinstance(raw_data, list):
                return {"ok": False, "error": "Struktur JSON harus berupa array daftar produk."}
            rows = raw_data
        except Exception as e:
            return {"ok": False, "error": f"Format JSON tidak valid: {e}"}
    else:
        # Format CSV / TSV
        delimiter = "\t" if "\t" in text.splitlines()[0] else ","
        try:
            f = io.StringIO(text)
            reader = csv.DictReader(f, delimiter=delimiter)
            rows = list(reader)
        except Exception as e:
            return {"ok": False, "error": f"Format CSV tidak dapat dibaca: {e}"}

    if not rows:
        return {"ok": False, "error": "Berkas tidak memiliki baris data produk."}

    for idx, row in enumerate(rows, start=1):
        # Normalisasi nama kolom (case-insensitive & spasi/underscore)
        row_norm = {}
        for k, v in row.items():
            if k:
                clean_k = re.sub(r"[_\s\-]+", "_", k.strip().lower())
                row_norm[clean_k] = v

        nama = sanitize_str(row_norm.get("nama_produk") or row_norm.get("nama") or row_norm.get("nama_product") or row_norm.get("product_name"), 120)
        if not nama:
            errors.append(f"Baris #{idx}: Kolom nama_produk wajib diisi.")
            continue

        raw_cat = sanitize_str(row_norm.get("kategori") or row_norm.get("category"), 40).lower()
        kategori = VALID_CATEGORIES.get(raw_cat)
        if not kategori:
            # Fallback deteksi kategori dari nama produk
            if any(k in nama.lower() for k in ["cabai", "tomat", "sayur", "bawang", "beras", "jagung"]):
                kategori = "Pertanian"
            elif any(k in nama.lower() for k in ["kopi", "sawit", "teh", "kakao", "karet", "cengkeh"]):
                kategori = "Perkebunan"
            elif any(k in nama.lower() for k in ["ikan", "lele", "nila", "udang", "gurame", "bandeng", "tuna"]):
                kategori = "Perikanan"
            elif any(k in nama.lower() for k in ["sapi", "kambing", "ayam", "bebek", "telur", "daging", "babi"]):
                kategori = "Peternakan"
            else:
                errors.append(f"Baris #{idx} ({nama}): Kategori '{raw_cat}' tidak valid. Pilih: Pertanian, Perkebunan, Perikanan, Peternakan.")
                continue

        sub_kategori = sanitize_str(row_norm.get("sub_kategori") or row_norm.get("subkategori") or row_norm.get("sub"), 60)
        jenis = sanitize_str(row_norm.get("jenis") or row_norm.get("varietas"), 120)
        satuan = sanitize_str(row_norm.get("satuan") or row_norm.get("unit") or "kg", 20).lower() or "kg"

        # Harga
        raw_harga = re.sub(r"[^\d.]", "", str(row_norm.get("harga") or row_norm.get("price") or "0"))
        try:
            harga = float(raw_harga)
            if harga <= 0:
                raise ValueError()
        except ValueError:
            errors.append(f"Baris #{idx} ({nama}): Harga harus berupa angka positif lebih besar dari 0.")
            continue

        # Stok
        raw_stok = re.sub(r"[^\d.]", "", str(row_norm.get("stok") or row_norm.get("stock") or "1"))
        try:
            stok = float(raw_stok)
            if stok < 1:
                stok = 1.0
        except ValueError:
            stok = 1.0

        # Kuota
        try:
            qmin = int(float(re.sub(r"[^\d.]", "", str(row_norm.get("kuota_minimum") or row_norm.get("kuota_min") or "1"))))
            if qmin < 1:
                qmin = 1
        except Exception:
            qmin = 1

        try:
            raw_qmax = row_norm.get("kuota_maksimum") or row_norm.get("kuota_max")
            qmax = int(float(re.sub(r"[^\d.]", "", str(raw_qmax)))) if raw_qmax else None
            if qmax is not None and qmax < qmin:
                qmax = qmin
        except Exception:
            qmax = None

        deskripsi = sanitize_str(row_norm.get("deskripsi") or row_norm.get("description") or f"Produk {nama} berkualitas segar langsung dari petani/penjual.", 2000)
        foto = sanitize_str(row_norm.get("foto") or row_norm.get("image") or row_norm.get("photo_url"), 255)

        non_halal = "babi" in nama.lower() or "babi" in sub_kategori.lower() or "babi" in jenis.lower()

        items.append({
            "nama_produk": nama,
            "kategori": kategori,
            "sub_kategori": sub_kategori or "Umum",
            "jenis": jenis or "-",
            "harga": harga,
            "satuan": satuan,
            "stok": stok,
            "kuota_minimum": qmin,
            "kuota_maksimum": qmax,
            "deskripsi": deskripsi,
            "foto": foto,
            "non_halal": non_halal,
        })

    return {
        "ok": len(items) > 0,
        "items": items,
        "total_parsed": len(items),
        "errors": errors
    }
