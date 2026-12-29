"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLang } from "@/lib/lang-context";
import { UI } from "@/lib/i18n";
import { SmartImage } from "@/components/ui/SmartImage";
import { CtaLink } from "@/components/ui/CtaLink";
import { AsciiField } from "@/components/ui/AsciiField";
import type { Profile } from "@/lib/types";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero({ profile }: { profile: Profile }) {
  const { t } = useLang();
  const reduced = useReducedMotion() ?? false;
  const [nameOut, setNameOut] = useState(false);
  const [photoDim, setPhotoDim] = useState(false);

  // Efek scroll berbasis ambang, bukan posisi per piksel: JS hanya menyalakan
  // saklar, gerakannya dijalankan CSS transition. Nilai yang dihitung ulang tiap
  // event scroll telat dari scroll di Firefox/Zen dan tampak berkedip.
  useEffect(() => {
    const sync = () => {
      setNameOut(window.scrollY > 80);
      setPhotoDim(window.scrollY > 240);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  // Kunci mount: animasi hero dijalankan sekali saat load, bukan tiap ganti bahasa.
  const fade = (delay: number, y = 16) =>
    reduced
      ? { initial: false as const, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: EASE },
        };

  return (
    <section
      id="top"
      // Di desktop, hero mengisi tinggi layar dikurangi header agar section
      // berikutnya tidak mengintip dan foto cutout bertumpu tepat di garis atas
      // About. `overflow-clip` memotong isi yang melewati garis
      // batas About tanpa membentuk scroll container dan tanpa memotong zoom teks.
      className="section-x relative flex flex-col overflow-clip pt-6 md:pt-8 lg:min-h-[calc(100svh-var(--header-h))] lg:pt-[3.5vh]"
    >
      <div className="section-inner relative flex flex-1 flex-col lg:justify-between">
        <AsciiField
          className={`absolute inset-x-0 bottom-0 z-0 mx-auto h-[360px] w-full transition-opacity duration-500 motion-reduce:transition-none sm:h-[410px] lg:h-[min(74svh,640px)] lg:w-[min(42vw,560px)] ${
            photoDim ? "lg:motion-safe:opacity-45" : ""
          }`}
        />

        {/*
          Nama lengkap tampil sebagai judul poster editorial di desktop:
          sejajar poros tengah dengan pil navbar melayang, dan menciptakan
          kontras tipografi untuk kemeja putih pada mode terang tanpa gradien
          atau glow. Pembungkus luar menangani pudar saat scroll (desktop saja); span di dalam
          menangani masked curtain reveal sekali saat halaman dibuka.
        */}
        <div
          className={`relative z-10 mb-3 transition-[opacity,scale] duration-500 ease-[var(--ease-brand)] motion-reduce:transition-none md:mb-6 lg:mb-0 ${
            nameOut ? "lg:motion-safe:scale-[0.94] lg:motion-safe:opacity-0" : ""
          }`}
        >
          <p className="m-0 overflow-hidden pb-[0.08em] font-display text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink md:text-center md:text-[clamp(36px,5.6vw,54px)] md:leading-[0.98] md:tracking-[-0.04em] lg:text-[clamp(52px,7.2vw,104px)] lg:leading-[0.94] lg:tracking-[-0.045em]">
            <motion.span
              className="block"
              {...(reduced
                ? { initial: false as const, animate: { y: "0%", opacity: 1 } }
                : {
                    initial: { y: "105%", opacity: 0 },
                    animate: { y: "0%", opacity: 1 },
                    transition: { duration: 0.75, ease: EASE },
                  })}
            >
              Arief Muhammad Usry
            </motion.span>
          </p>
        </div>

        {/*
          Baris konten utama (kiri: peran dan ringkasan, kanan: status lokasi
          dan tombol aksi). Di desktop (lg+), keduanya mengapit poros tengah
          yang ditempati foto cutout di dasar section. Di tablet (md), keduanya
          duduk bersebelahan 2 kolom di atas foto agar tidak terlalu sempit.
        */}
        <div className="relative z-30 flex flex-col gap-6 md:grid md:grid-cols-2 md:items-end md:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(290px,380px)_minmax(0,1fr)] lg:gap-8 lg:pb-10 lg:pt-28">
          <div className="min-w-0">
            <motion.h1
              className="mt-0 mb-3.5 max-w-[540px] font-display text-[clamp(30px,7.5vw,42px)] leading-[1.06] font-semibold tracking-[-0.035em] text-pretty md:text-[clamp(26px,3.2vw,34px)] md:leading-[1.1] lg:mb-3 lg:max-w-[360px] lg:text-[clamp(22px,2.1vw,28px)] lg:leading-[1.16] lg:tracking-[-0.025em]"
              {...fade(0.12, 14)}
            >
              {t(profile.heroTitle)}
            </motion.h1>

            <motion.p
              className="m-0 max-w-[500px] font-body text-[15.5px] leading-[1.64] font-normal text-body-2 text-pretty lg:max-w-[350px] lg:text-[14.5px] lg:leading-[1.62]"
              {...fade(0.2, 14)}
            >
              {t(profile.heroSub)}
            </motion.p>
          </div>

          {/* Ruang tengah di desktop untuk jalur foto cutout agar teks tidak menabrak subjek. */}
          <div aria-hidden="true" className="hidden lg:block" />

          <motion.div
            className="flex min-w-0 flex-col gap-3.5 md:items-end md:text-right"
            {...fade(0.24, 14)}
          >
            {profile.contactNote ? (
              <p className="m-0 font-mono text-xs leading-relaxed font-medium text-muted">
                {t(profile.contactNote)}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3 md:justify-end">
              {/* Primer: gelap, kontras penuh dengan halaman */}
              <CtaLink href="#projects">{t(UI.ctaWork)}</CtaLink>

              {/* Sekunder: aksen biru tunggal khusus CV. Tanpa berkas CV, tombol tidak dirender. */}
              {profile.cvUrl ? (
                <CtaLink
                  variant="accent"
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t(UI.ctaCv)}
                </CtaLink>
              ) : null}
            </div>
          </motion.div>
        </div>

        {/*
          Foto profil cutout di poros tengah.

          Pembungkus luar menangani pudar saat scroll di desktop agar tidak
          bertabrakan dengan animasi masuk di elemen dalam. Di desktop (lg+),
          posisinya absolut menempel dasar pembungkus di z-20 dengan
          pointer-events-none agar tidak menghalangi klik tombol.
        */}
        <div
          className={`transition-opacity duration-500 motion-reduce:transition-none ${
            photoDim ? "lg:motion-safe:opacity-45" : ""
          } ${
            profile.photoUrl
              ? "relative z-20 mx-auto mt-8 flex w-full max-w-[360px] justify-center md:mt-10 md:max-w-[400px] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:max-w-none"
              : "relative z-20 mx-auto mt-8 w-full max-w-[320px] overflow-hidden rounded-t-xl border border-b-0 border-[var(--color-line-strong)] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:w-[320px]"
          }`}
        >
          <motion.div
            className="flex w-full justify-center"
            {...(reduced
              ? { initial: false as const, animate: { opacity: 1, y: 0, scale: 1 } }
              : {
                  initial: { opacity: 0, y: 28, scale: 0.985 },
                  animate: { opacity: 1, y: 0, scale: 1 },
                  transition: { duration: 0.8, delay: 0.1, ease: EASE },
                })}
          >
            <SmartImage
              src={profile.photoUrl}
              alt={`${t(UI.photoAlt)}: ${profile.name}`}
              label={t(UI.photoPlaceholder)}
              priority
              fit="contain"
              align="bottom"
              sizes="(max-width: 768px) 360px, (max-width: 1024px) 400px, 480px"
              className={
                profile.photoUrl
                  ? "h-[360px] w-full sm:h-[410px] lg:h-[min(74svh,640px)] lg:w-[min(42vw,480px)]"
                  : "h-[320px] w-full lg:h-[380px]"
              }
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
