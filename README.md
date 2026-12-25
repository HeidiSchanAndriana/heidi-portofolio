# 3D Robotics Portfolio — Heidi Schan Andriana

Website portofolio 3D interaktif berbasis **Three.js (WebGL)** dengan tema *dark charcoal + neon cyan*, siap deploy **gratis di Vercel** tanpa backend atau database.

## Fitur Utama
- **8 Stasiun 3D berkesinambungan mengikuti scroll:** kamera 3D terbang halus dari Hero → SAFMC 2025 → KRTI 2024 VTOL → Deep Under ROV → Experience → Awards → Skills → Contact.
- **Model 3D prosedural + Frame Foto 3D bertekstur:** Quad Drone interaktif (tilt mengikuti mouse), Dual Drone SAFMC + foto Wearable Glove, VTOL UAV 11 kg bersayap merah + foto lapangan, **Deep Under ROV** (lambung oranye + rangka akrilik + *IBVS Visual Lock toggle* interaktif + foto kolam uji), serta 3D Carousel Penghargaan.
- **Panel teks Z-depth (`perspective` + `translate3d`)**, navigasi *chapter rail* di kanan layar, toggle bahasa **EN / ID**, dan **Lightbox** foto ukuran penuh.

## Cara Deploy Gratis ke Vercel via GitHub
1. Buat repositori baru di [GitHub](https://github.com/new) (mis. `heidi-portfolio`).
2. Commit & push folder `portfolio-web`:
   ```powershell
   git config user.name "Heidi Schan Andriana"
   git config user.email "heidischanandriana@gmail.com"
   git add .
   git commit -m "3D Robotics Portfolio"
   git remote add origin https://github.com/USERNAME/heidi-portfolio.git
   git push -u origin main
   ```
3. Buka [Vercel](https://vercel.com) → login dengan GitHub → **Add New → Project** → pilih repo → **Deploy**.
