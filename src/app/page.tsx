"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const features = [
  {
    title: "지도 기반 스낵 탐색",
    description: "서울 곳곳의 스낵 스팟을 카테고리별로 빠르게 확인합니다.",
  },
  {
    title: "즉시 제보",
    description: "내 주변 숨은 스팟을 좌표로 찍어 바로 공유합니다.",
  },
  {
    title: "후기와 평점",
    description: "실시간 리뷰로 맛과 분위기를 한눈에 파악합니다.",
  },
];

const steps = [
  "앱 열기",
  "스팟 탐색 또는 제보",
  "후기 등록",
  "새로운 스팟 발견",
];

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState({ width: 1200, height: 800 });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY || 0);
    const handleMouseMove = (event: MouseEvent) => {
      setMouse({ x: event.clientX, y: event.clientY });
    };
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    handleScroll();
    handleResize();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    if (!elements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
    };
  }, []);

  const heroShift = Math.min(scrollY * 0.08, 24);
  const glowShift = Math.min(scrollY * 0.12, 40);
  const mouseX = mouse.x || viewport.width / 2;
  const mouseY = mouse.y || viewport.height / 2;
  const radialBackground = useMemo(
    () =>
      `radial-gradient(480px at ${mouseX}px ${mouseY}px, rgba(253, 230, 138, 0.28), rgba(255, 255, 255, 0))`,
    [mouseX, mouseY]
  );

  return (
    <div className="relative min-h-screen bg-white text-slate-900">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{ background: radialBackground }}
        aria-hidden
      />
      <div className="relative overflow-hidden">
        <div
          className="absolute left-1/2 top-[-160px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-amber-200/50 blur-[140px] glow"
          style={{ transform: `translate(-50%, ${glowShift * 0.4}px)` }}
        />
        <div
          className="absolute right-[-120px] top-20 h-[320px] w-[320px] rounded-full bg-rose-200/40 blur-[120px] glow"
          style={{ transform: `translateY(${glowShift * 0.6}px)` }}
        />
        <div
          className="absolute left-[-80px] bottom-[-120px] h-[260px] w-[260px] rounded-full bg-orange-200/50 blur-[120px] glow"
          style={{ transform: `translateY(${glowShift * 0.3}px)` }}
        />

        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-sm font-semibold text-amber-700">
              SM
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Snack Map</p>
              <p className="text-sm font-semibold text-slate-900">서울 스낵 스팟</p>
            </div>
          </div>
          <Link
            href="/map"
            className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-[#2a140b] shadow-lg shadow-amber-300/30 transition hover:-translate-y-0.5"
          >
            앱 열기
          </Link>
        </header>

        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-6 pb-20 pt-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-700">
              Warm bites · Local stories
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              스낵 스팟을
              <span className="block text-amber-700">지도 위에서 찾고,</span>
              모두와 나누세요.
            </h1>
            <p className="max-w-xl text-base text-slate-600">
              Snack Map은 주변 간식 스팟을 빠르게 찾고, 직접 제보하고, 후기를
              공유하는 지도형 커뮤니티입니다. 간단한 제보와 리뷰로 동네 스낵을
              더 맛있게 만들어보세요.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/map"
                className="rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-[#2a140b] shadow-lg shadow-amber-400/30 transition hover:-translate-y-0.5"
              >
                지금 시작하기
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-amber-200/70 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-amber-300"
              >
                사용 방법 보기
              </Link>
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                실시간 제보 반영
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-200" />
                카테고리별 탐색
              </div>
            </div>
          </div>

          <div className="relative">
            <div style={{ transform: `translateY(${heroShift}px)` }}>
              <div className="rounded-3xl border border-amber-200/60 bg-amber-50/70 p-6 shadow-2xl backdrop-blur floaty">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>오늘의 추천</span>
                    <span className="rounded-full bg-amber-300/40 px-3 py-1 text-xs text-amber-600">
                      NEW
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      {
                        name: "성수 크루아상 바",
                        category: "베이커리",
                        rating: "4.4",
                      },
                      {
                        name: "광장시장 빈대떡",
                        category: "시장",
                        rating: "4.7",
                      },
                      {
                        name: "홍대 즉석 떡볶이",
                        category: "분식",
                        rating: "4.5",
                      },
                    ].map((spot) => (
                      <div
                        key={spot.name}
                        className="flex items-center justify-between rounded-2xl border border-amber-200/60 bg-white px-4 py-3 transition hover:-translate-y-0.5"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{spot.name}</p>
                          <p className="text-xs text-slate-500">{spot.category}</p>
                        </div>
                        <span className="text-sm font-semibold text-amber-600">
                          {spot.rating}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-dashed border-amber-200/70 bg-amber-50/70 px-4 py-3 text-xs text-slate-500">
                    버튼 한 번으로 스팟 제보, 지도에 즉시 반영됩니다.
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-8 -left-6 hidden h-24 w-24 rounded-3xl border border-amber-200/60 bg-amber-50/70 sm:block floaty" />
            <div className="absolute -right-4 top-6 hidden h-16 w-16 rounded-2xl border border-amber-200/60 bg-amber-50/70 sm:block floaty" />
          </div>
        </section>
      </div>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20">
        <div className="grid items-center gap-8 rounded-3xl border border-amber-200/60 bg-amber-50/70 p-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
              Spot Preview
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              지도에서 바로 확인해보세요.
            </h2>
            <p className="text-sm text-slate-500">
              실시간 스낵 스팟과 제보 위치를 지도로 확인하고, 동네의 새로운 맛집을
              빠르게 발견할 수 있어요.
            </p>
            <Link
              href="/map"
              className="inline-flex items-center rounded-full border border-amber-200/70 px-5 py-2 text-sm font-semibold text-amber-700 transition hover:border-amber-300"
            >
              지도에서 확인해보세요
            </Link>
          </div>
          <div className="overflow-hidden rounded-3xl border border-amber-200/70 bg-white shadow-lg">
            <div className="relative aspect-[16/9] w-full">
              <Image
                src="/landing1.png"
                alt="스낵 스팟 지도 미리보기"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 480px, 100vw"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20">
        <div className="grid gap-6 rounded-3xl border border-amber-200/60 bg-amber-50/70 p-8 md:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              data-reveal
              className="space-y-2 reveal"
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <p className="text-sm font-semibold text-slate-900">{feature.title}</p>
              <p className="text-sm text-slate-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto w-full max-w-6xl px-6 pb-20">
        <div className="flex flex-col gap-6 rounded-3xl border border-amber-200/60 bg-amber-50/70 p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">How it works</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">간단한 4단계</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div
                key={step}
                data-reveal
                className="rounded-2xl border border-amber-200/60 bg-white px-4 py-5 reveal"
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <p className="text-xs text-slate-400">STEP {index + 1}</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-amber-200/30 bg-amber-300/10 p-8 md:flex-row md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-700">
              Join the snack hunt
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">
              지금 바로 스낵 지도를 열어보세요.
            </h3>
          </div>
          <Link
            href="/map"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#2a140b] shadow-lg shadow-amber-300/30 transition hover:-translate-y-0.5"
          >
            스낵 스팟 보기
          </Link>
        </div>
      </section>

      <footer className="border-t border-amber-200/60 py-8">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 text-xs text-slate-400">
          <span>Snack Map</span>
          <span>서울 스낵 스팟을 함께 만들어가요.</span>
        </div>
      </footer>
    </div>
  );
}
