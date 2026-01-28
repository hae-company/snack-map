"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { buildMarkerSvg, getRatingTier } from "@/lib/markerSvgs";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocateFixed } from "lucide-react";

declare global {
  interface Window {
    kakao?: {
      maps: {
        LatLng: new (lat: number, lng: number) => any;
        LatLngBounds: new () => any;
        Map: new (container: HTMLElement, options: any) => any;
        Marker: new (options: any) => any;
        MarkerImage: new (src: string, size: any, options?: any) => any;
        Circle: new (options: any) => any;
        CustomOverlay: new (options: any) => any;
        Size: new (width: number, height: number) => any;
        Point: new (x: number, y: number) => any;
        event: {
          addListener: (target: any, type: string, handler: () => void) => void;
        };
        load: (callback: () => void) => void;
      };
    };
  }
}

type SnackSpot = {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  price: string;
};

type Review = {
  id: string;
  spot_id: string;
  author: string;
  rating: number;
  comment: string;
  created_at: string;
};

const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };


const loadKakaoMapScript = (appKey: string) =>
  new Promise<void>((resolve, reject) => {
    if (window.kakao?.maps) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false`;
    script.onload = () => {
      if (!window.kakao?.maps) {
        reject(new Error("Kakao Maps SDK failed to load."));
        return;
      }
      window.kakao.maps.load(() => resolve());
    };
    script.onerror = () => reject(new Error("Unable to load Kakao Maps SDK."));
    document.head.appendChild(script);
  });

export default function Home() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const hasCenteredOnUserRef = useRef(false);
  const markersRef = useRef<any[]>([]);
  const newBadgesRef = useRef<any[]>([]);
  const circleRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const markerImageCache = useRef<Map<string, any>>(new Map());
  const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? "";
  const [mapStatus, setMapStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );
  const [reportMapStatus, setReportMapStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [isReportMapOpen, setIsReportMapOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("전체");
  const [spots, setSpots] = useState<SnackSpot[]>([]);
  const [reportedSpots, setReportedSpots] = useState<SnackSpot[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [isBrowseOpen, setIsBrowseOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStatus, setReviewStatus] = useState<"idle" | "loading" | "error">(
    "idle"
  );
  const [submitStatus, setSubmitStatus] = useState<"idle" | "saving" | "error">(
    "idle"
  );
  const [ratingsBySpot, setRatingsBySpot] = useState<Record<string, number>>({});
  const [categoriesFromDb, setCategoriesFromDb] = useState<string[]>([]);
  const [spotStatus, setSpotStatus] = useState<"idle" | "loading" | "error">("idle");
  const [reviewForm, setReviewForm] = useState({
    author: "",
    rating: "5",
    comment: "",
  });
  const [reportCategory, setReportCategory] = useState("");
  const [reportLocation, setReportLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [reportStatus, setReportStatus] = useState<"idle" | "saving" | "error">(
    "idle"
  );
  const reportMapContainerRef = useRef<HTMLDivElement | null>(null);
  const reportMapWrapperRef = useRef<HTMLDivElement | null>(null);
  const reportMapRef = useRef<any>(null);
  const reportMarkerRef = useRef<any>(null);
  const reportUserMarkerRef = useRef<any>(null);
  const reportObserverRef = useRef<ResizeObserver | null>(null);
  const hasReportListenerRef = useRef(false);
  const isReportOpenRef = useRef(isReportOpen);

  const allSpots = useMemo(() => [...spots, ...reportedSpots], [reportedSpots, spots]);
  const categories = useMemo(() => {
    const fromDb = categoriesFromDb.length
      ? categoriesFromDb
      : allSpots.map((spot) => spot.category);
    const merged = Array.from(new Set([...fromDb, ...reportedSpots.map((spot) => spot.category)]));
    return ["전체", ...merged];
  }, [allSpots, categoriesFromDb, reportedSpots]);
  const filteredSpots = useMemo(
    () =>
      activeCategory === "전체"
        ? allSpots
        : allSpots.filter((spot) => spot.category === activeCategory),
    [activeCategory, allSpots]
  );
  const selectedSpot = useMemo(
    () => allSpots.find((spot) => spot.id === selectedId),
    [allSpots, selectedId]
  );
  const isSupabaseReady = Boolean(supabase);
  const resolvedRating = (spotId: string, fallback: number) =>
    ratingsBySpot[spotId] ?? fallback;
  const hasReviews = (spotId: string) => typeof ratingsBySpot[spotId] === "number";
  const enrichedSpots = useMemo(
    () =>
      filteredSpots.map((spot) => ({
        ...spot,
        resolvedRating: resolvedRating(spot.id, spot.rating),
        hasReviews: hasReviews(spot.id),
      })),
    [filteredSpots, ratingsBySpot]
  );

  useEffect(() => {
    if (!appKey) {
      setMapStatus("error");
      return;
    }

    let cancelled = false;
    setMapStatus("loading");

    loadKakaoMapScript(appKey)
      .then(() => {
        if (cancelled) {
          return;
        }
        if (!mapContainerRef.current || !window.kakao?.maps) {
          setMapStatus("error");
          return;
        }
        mapRef.current = new window.kakao.maps.Map(mapContainerRef.current, {
          center: new window.kakao.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: 6,
        });
        setMapStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setMapStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [appKey]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isActive = true;
    setSpotStatus("loading");

    Promise.all([
      supabase.from("categories").select("id, name").order("name"),
      supabase
        .from("spots")
        .select("id, name, category_id, address, lat, lng, rating, price"),
    ]).then(([categoryResult, spotResult]) => {
      if (!isActive) {
        return;
      }

      if (categoryResult.error || spotResult.error) {
        setSpotStatus("error");
        return;
      }

      const categoryMap = new Map<string, string>(
        (categoryResult.data ?? []).map((row) => [String(row.id), row.name])
      );
      setCategoriesFromDb(
        (categoryResult.data ?? []).map((row) => row.name).filter(Boolean)
      );

      const nextSpots = (spotResult.data ?? []).map((row) => ({
        id: String(row.id),
        name: row.name,
        category: categoryMap.get(String(row.category_id)) ?? "기타",
        address: row.address,
        lat: Number(row.lat),
        lng: Number(row.lng),
        rating: Number(row.rating ?? 0),
        price: row.price ?? "",
      }));
      setSpots(nextSpots);
      setSpotStatus("idle");
    });

    return () => {
      isActive = false;
    };
  }, [supabase]);

  useEffect(() => {
    if (mapStatus !== "ready" || !mapRef.current || !window.kakao?.maps) {
      return;
    }

    markersRef.current.forEach((marker) => marker.setMap(null));
    newBadgesRef.current.forEach((overlay) => overlay.setMap(null));
    markersRef.current = enrichedSpots.map((spot) => {
      const cacheKey = `${spot.category}-${spot.resolvedRating.toFixed(1)}`;
      let markerImage = markerImageCache.current.get(cacheKey);
      if (!markerImage) {
        const svg = buildMarkerSvg(spot.category, spot.resolvedRating);
        const imageSrc = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
        const tier = getRatingTier(spot.resolvedRating);
        const imageSize = new window.kakao.maps.Size(tier.size, tier.size);
        const imageOption = {
          offset: new window.kakao.maps.Point(tier.size / 2, tier.size / 2),
        };
        markerImage = new window.kakao.maps.MarkerImage(
          imageSrc,
          imageSize,
          imageOption
        );
        markerImageCache.current.set(cacheKey, markerImage);
      }
      const marker = new window.kakao.maps.Marker({
        position: new window.kakao.maps.LatLng(spot.lat, spot.lng),
        map: mapRef.current,
        title: spot.name,
        image: markerImage,
      });
      window.kakao.maps.event.addListener(marker, "click", () => {
        setSelectedId(spot.id);
      });
      if (!spot.hasReviews) {
        const badgeContent = [
          "<style>",
          "@keyframes bob{0%,100%{transform:translateY(0);}50%{transform:translateY(-4px);}}",
          "</style>",
          "<div style=\"display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:linear-gradient(135deg,#fef3c7,#fecaca);color:#b45309;font-size:10px;font-weight:800;letter-spacing:0.08em;box-shadow:0 8px 18px rgba(15,23,42,0.18);border:1px solid rgba(251,191,36,0.6);animation:bob 1.6s ease-in-out infinite;\">",
          "<span style=\"font-size:12px;\">✨</span>",
          "<span>NEW</span>",
          "</div>",
        ].join("");
        const overlay = new window.kakao.maps.CustomOverlay({
          position: new window.kakao.maps.LatLng(spot.lat, spot.lng),
          content: badgeContent,
          yAnchor: 1.7,
          zIndex: 3,
        });
        overlay.setMap(mapRef.current);
        newBadgesRef.current.push(overlay);
      }
      return marker;
    });

    if (enrichedSpots.length > 0) {
      const bounds = new window.kakao.maps.LatLngBounds();
      enrichedSpots.forEach((spot) => {
        bounds.extend(new window.kakao.maps.LatLng(spot.lat, spot.lng));
      });
      mapRef.current.setBounds(bounds);
    }
  }, [enrichedSpots, mapStatus]);

  useEffect(() => {
    if (mapStatus !== "ready" || !mapRef.current || !window.kakao?.maps) {
      return;
    }
    const target = allSpots.find((spot) => spot.id === selectedId);
    if (!target) {
      return;
    }
    mapRef.current.panTo(new window.kakao.maps.LatLng(target.lat, target.lng));
  }, [allSpots, mapStatus, selectedId]);

  useEffect(() => {
    if (mapStatus !== "ready") {
      return;
    }
    if (!("geolocation" in navigator)) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setUserLocation(null);
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
      }
    );
  }, [mapStatus]);

  useEffect(() => {
    if (mapStatus !== "ready" || !mapRef.current || !window.kakao?.maps || !userLocation) {
      return;
    }

    if (!hasCenteredOnUserRef.current) {
      mapRef.current.setCenter(
        new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng)
      );
      hasCenteredOnUserRef.current = true;
    }

    if (!circleRef.current) {
      circleRef.current = new window.kakao.maps.Circle({
        map: mapRef.current,
        center: new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng),
        radius: 1000,
        strokeWeight: 2,
        strokeColor: "#16a34a",
        strokeOpacity: 0.7,
        fillColor: "#22c55e",
        fillOpacity: 0.18,
      });
    } else {
      circleRef.current.setCenter(
        new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng)
      );
    }
  }, [mapStatus, userLocation]);

  useEffect(() => {
    isReportOpenRef.current = isReportOpen;
    if (isReportOpen) {
      setReportStatus("idle");
    }
    if (!isReportOpen) {
      setIsReportMapOpen(false);
      if (reportMarkerRef.current) {
        reportMarkerRef.current.setMap(null);
      }
      if (reportUserMarkerRef.current) {
        reportUserMarkerRef.current.setMap(null);
      }
      if (reportMapRef.current && window.kakao?.maps) {
        reportMapRef.current.setCenter(
          new window.kakao.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng)
        );
      }
      reportMapRef.current = null;
      hasReportListenerRef.current = false;
      reportObserverRef.current?.disconnect();
      reportObserverRef.current = null;
    }
  }, [isReportOpen]);

  useEffect(() => {
    if (
      mapStatus !== "ready" ||
      !reportMapContainerRef.current ||
      !window.kakao?.maps ||
      !isReportOpen ||
      !isReportMapOpen
    ) {
      return;
    }

    const center = userLocation ?? DEFAULT_CENTER;
    const handleClick = (mouseEvent: any) => {
      if (!isReportOpenRef.current) {
        return;
      }
      const latlng = mouseEvent.latLng;
      const lat = latlng.getLat ? latlng.getLat() : latlng.lat;
      const lng = latlng.getLng ? latlng.getLng() : latlng.lng;
      setReportLocation({ lat, lng });
      setReportStatus("idle");

      if (!reportMarkerRef.current) {
        reportMarkerRef.current = new window.kakao.maps.Marker({
          position: latlng,
          map: reportMapRef.current,
          draggable: true,
        });
        window.kakao.maps.event.addListener(reportMarkerRef.current, "dragend", () => {
          const position = reportMarkerRef.current.getPosition();
          const movedLat = position.getLat ? position.getLat() : position.lat;
          const movedLng = position.getLng ? position.getLng() : position.lng;
          setReportLocation({ lat: movedLat, lng: movedLng });
        });
      } else {
        reportMarkerRef.current.setPosition(latlng);
        reportMarkerRef.current.setMap(reportMapRef.current);
      }
    };

    const ensureMap = () => {
      if (!reportMapContainerRef.current || !window.kakao?.maps) {
        setReportMapStatus("error");
        return;
      }
      const { clientWidth, clientHeight } = reportMapContainerRef.current;
      if (clientWidth === 0 || clientHeight === 0) {
        return;
      }
      if (!reportMapRef.current) {
        reportMapRef.current = new window.kakao.maps.Map(
          reportMapContainerRef.current,
          {
            center: new window.kakao.maps.LatLng(center.lat, center.lng),
            level: 4,
          }
        );
      } else {
        reportMapRef.current.setCenter(
          new window.kakao.maps.LatLng(center.lat, center.lng)
        );
      }
      reportMapRef.current.relayout();
      setReportMapStatus("ready");
      if (!hasReportListenerRef.current && reportMapRef.current) {
        window.kakao.maps.event.addListener(reportMapRef.current, "click", handleClick);
        hasReportListenerRef.current = true;
      }
    };

    if (!reportObserverRef.current) {
      reportObserverRef.current = new ResizeObserver(() => {
        ensureMap();
      });
      reportObserverRef.current.observe(reportMapContainerRef.current);
    }
    requestAnimationFrame(ensureMap);

    return () => {
      reportObserverRef.current?.disconnect();
      reportObserverRef.current = null;
    };
  }, [isReportMapOpen, isReportOpen, mapStatus, userLocation]);

  useEffect(() => {
    if (mapStatus !== "ready" || !mapRef.current || !window.kakao?.maps || !userLocation) {
      return;
    }

    const svg = [
      "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
      "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>",
      "<stop offset='0%' stop-color='#fef3c7'/>",
      "<stop offset='100%' stop-color='#fde68a'/>",
      "</linearGradient></defs>",
      "<circle cx='32' cy='28' r='18' fill='url(#g)' stroke='#f59e0b' stroke-width='2'/>",
      "<circle cx='25' cy='26' r='2.8' fill='#1f2937'/>",
      "<circle cx='39' cy='26' r='2.8' fill='#1f2937'/>",
      "<path d='M24 34c3 3 13 3 16 0' stroke='#1f2937' stroke-width='2.5' fill='none' stroke-linecap='round'/>",
      "<path d='M14 50c4-8 11-12 18-12s14 4 18 12' fill='#22c55e' opacity='0.9'/>",
      "</svg>",
    ].join("");

    const imageSrc = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    const imageSize = new window.kakao.maps.Size(48, 48);
    const imageOption = { offset: new window.kakao.maps.Point(24, 44) };
    const markerImage = new window.kakao.maps.MarkerImage(
      imageSrc,
      imageSize,
      imageOption
    );

    if (!userMarkerRef.current) {
      userMarkerRef.current = new window.kakao.maps.Marker({
        map: mapRef.current,
        position: new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng),
        title: "내 위치",
        image: markerImage,
      });
    } else {
      userMarkerRef.current.setImage(markerImage);
      userMarkerRef.current.setPosition(
        new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng)
      );
    }
  }, [mapStatus, userLocation]);

  useEffect(() => {
    if (
      mapStatus !== "ready" ||
      !reportMapRef.current ||
      !window.kakao?.maps ||
      !isReportOpen ||
      !isReportMapOpen ||
      !userLocation
    ) {
      return;
    }

    const svg = [
      "<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 64 64'>",
      "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>",
      "<stop offset='0%' stop-color='#fef3c7'/>",
      "<stop offset='100%' stop-color='#fde68a'/>",
      "</linearGradient></defs>",
      "<circle cx='32' cy='28' r='18' fill='url(#g)' stroke='#f59e0b' stroke-width='2'/>",
      "<circle cx='25' cy='26' r='2.8' fill='#1f2937'/>",
      "<circle cx='39' cy='26' r='2.8' fill='#1f2937'/>",
      "<path d='M24 34c3 3 13 3 16 0' stroke='#1f2937' stroke-width='2.5' fill='none' stroke-linecap='round'/>",
      "<path d='M14 50c4-8 11-12 18-12s14 4 18 12' fill='#22c55e' opacity='0.9'/>",
      "</svg>",
    ].join("");

    const imageSrc = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    const imageSize = new window.kakao.maps.Size(40, 40);
    const imageOption = { offset: new window.kakao.maps.Point(20, 36) };
    const markerImage = new window.kakao.maps.MarkerImage(
      imageSrc,
      imageSize,
      imageOption
    );

    if (!reportUserMarkerRef.current) {
      reportUserMarkerRef.current = new window.kakao.maps.Marker({
        map: reportMapRef.current,
        position: new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng),
        title: "내 위치",
        image: markerImage,
      });
    } else {
      reportUserMarkerRef.current.setImage(markerImage);
      reportUserMarkerRef.current.setPosition(
        new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng)
      );
      reportUserMarkerRef.current.setMap(reportMapRef.current);
    }
  }, [isReportMapOpen, isReportOpen, mapStatus, userLocation]);

  useEffect(() => {
    if (!filteredSpots.find((spot) => spot.id === selectedId) && filteredSpots[0]) {
      setSelectedId(filteredSpots[0].id);
    }
  }, [filteredSpots, selectedId]);


  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isActive = true;
    supabase
      .from("reviews")
      .select("spot_id, rating")
      .then(({ data, error }) => {
        if (!isActive || error) {
          return;
        }
        const summary: Record<string, { total: number; count: number }> = {};
        (data ?? []).forEach((row) => {
          const spotId = row.spot_id as string;
          const rating = Number(row.rating);
          if (!summary[spotId]) {
            summary[spotId] = { total: 0, count: 0 };
          }
          summary[spotId].total += rating;
          summary[spotId].count += 1;
        });
        const averages: Record<string, number> = {};
        Object.entries(summary).forEach(([spotId, value]) => {
          averages[spotId] = Number((value.total / value.count).toFixed(1));
        });
        setRatingsBySpot(averages);
      });

    return () => {
      isActive = false;
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !selectedId) {
      return;
    }

    let isActive = true;
    setReviewStatus("loading");

    supabase
      .from("reviews")
      .select("id, spot_id, author, rating, comment, created_at")
      .eq("spot_id", selectedId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!isActive) {
          return;
        }
        if (error) {
          setReviewStatus("error");
          return;
        }
        setReviews((data as Review[]) ?? []);
        setReviewStatus("idle");
      });

    return () => {
      isActive = false;
    };
  }, [selectedId, supabase]);

  const handleReviewSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !selectedId) {
      return;
    }
    if (!reviewForm.author || !reviewForm.comment) {
      return;
    }

    setSubmitStatus("saving");
    const { error } = await supabase.from("reviews").insert({
      spot_id: selectedId,
      author: reviewForm.author,
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment,
    });

    if (error) {
      setSubmitStatus("error");
      return;
    }

    setReviewForm({ author: "", rating: "5", comment: "" });
    setSubmitStatus("idle");

    const { data } = await supabase
      .from("reviews")
      .select("id, spot_id, author, rating, comment, created_at")
      .eq("spot_id", selectedId)
      .order("created_at", { ascending: false });
    setReviews((data as Review[]) ?? []);

    const { data: allRatings } = await supabase
      .from("reviews")
      .select("spot_id, rating");
    const summary: Record<string, { total: number; count: number }> = {};
    (allRatings ?? []).forEach((row) => {
      const spotId = row.spot_id as string;
      const rating = Number(row.rating);
      if (!summary[spotId]) {
        summary[spotId] = { total: 0, count: 0 };
      }
      summary[spotId].total += rating;
      summary[spotId].count += 1;
    });
    const averages: Record<string, number> = {};
    Object.entries(summary).forEach(([spotId, value]) => {
      averages[spotId] = Number((value.total / value.count).toFixed(1));
    });
    setRatingsBySpot(averages);
  };

  const handleReportSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedCategory = reportCategory.trim();
    if (!trimmedCategory || !reportLocation) {
      setReportStatus("error");
      return;
    }

    setReportStatus("saving");
    const nextIndex = reportedSpots.length + 1;
    const newSpot: SnackSpot = {
      id: `report-${Date.now()}`,
      name: `제보 스팟 ${nextIndex}`,
      category: trimmedCategory,
      address: `${reportLocation.lat.toFixed(4)}, ${reportLocation.lng.toFixed(4)}`,
      lat: reportLocation.lat,
      lng: reportLocation.lng,
      rating: 0,
      price: "제보됨",
    };

    setReportedSpots((prev) => [newSpot, ...prev]);
    setActiveCategory("전체");
    setSelectedId(newSpot.id);
    setReportCategory("");
    setReportLocation(null);
    setReportStatus("idle");
    setIsReportOpen(false);
    setIsReportMapOpen(false);
    if (mapRef.current && window.kakao?.maps) {
      mapRef.current.panTo(
        new window.kakao.maps.LatLng(newSpot.lat, newSpot.lng)
      );
    }
  };

  const handleReportCenter = () => {
    if (!reportMapRef.current || !window.kakao?.maps) {
      return;
    }
    const center = userLocation ?? DEFAULT_CENTER;
    reportMapRef.current.setCenter(
      new window.kakao.maps.LatLng(center.lat, center.lng)
    );
  };


  const handleMoveToUser = () => {
    if (!userLocation || !mapRef.current || !window.kakao?.maps) {
      return;
    }
    mapRef.current.panTo(
      new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng)
    );
  };

  const handleOpenReportMap = () => {
    setReportMapStatus("loading");
    setIsReportMapOpen(true);
  };

  const handleConfirmReportMap = () => {
    setIsReportMapOpen(false);
  };

  useEffect(() => {
    if (!isReportMapOpen) {
      reportMapRef.current = null;
      hasReportListenerRef.current = false;
      reportObserverRef.current?.disconnect();
      reportObserverRef.current = null;
      setReportMapStatus("idle");
      if (reportMarkerRef.current) {
        reportMarkerRef.current.setMap(null);
      }
      if (reportUserMarkerRef.current) {
        reportUserMarkerRef.current.setMap(null);
      }
    }
  }, [isReportMapOpen]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-white">
      <div ref={mapContainerRef} className="absolute inset-0" />

      {isReportOpen && isReportMapOpen && (
        <div className="absolute inset-0 z-[60] bg-slate-950/40 backdrop-blur-sm">
          <div
            ref={reportMapWrapperRef}
            className="pointer-events-auto absolute bottom-24 right-4 w-[320px]"
          >
            <Card className="border-slate-200/70 bg-white/95 shadow-xl backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">제보 위치 선택</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
              <div
                key={isReportMapOpen ? "report-map-open" : "report-map-closed"}
                ref={reportMapContainerRef}
                className="h-56 w-full overflow-hidden rounded-2xl border border-slate-200"
              >
                  {reportMapStatus === "loading" && (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                      지도를 불러오는 중...
                    </div>
                  )}
                  {reportMapStatus === "error" && (
                    <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs text-rose-500">
                      제보용 지도를 불러오지 못했습니다. 카카오 키와 허용 도메인을
                      확인해주세요.
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  지도에서 위치를 클릭하거나 핀을 드래그하세요.
                </p>
                <div className="flex items-center justify-between">
                  <Button type="button" variant="outline" size="sm" onClick={handleReportCenter}>
                    내 위치로 중심
                  </Button>
                  <Button type="button" size="sm" onClick={handleConfirmReportMap}>
                    완료
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-sm rounded-2xl bg-white/90 p-4 text-slate-900 shadow-lg backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
          Snack Map
        </p>
        <h1 className="mt-2 text-xl font-semibold">서울 스낵 스팟 지도</h1>
        <p className="mt-1 text-sm text-slate-600">
          카카오맵 기반으로 주변 간식 스팟과 후기를 확인하세요.
        </p>
        {selectedSpot && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
            선택: {selectedSpot.name} · {selectedSpot.category} · 평점{" "}
            {resolvedRating(selectedSpot.id, selectedSpot.rating)}
            {!hasReviews(selectedSpot.id) && (
              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                NEW!
              </span>
            )}
          </div>
        )}
      </div>

      {mapStatus === "error" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-6 text-center">
          <div className="max-w-sm rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
            <p className="text-sm font-semibold">카카오맵 연결이 필요합니다.</p>
            <p className="mt-2 text-xs text-slate-500">
              `.env.local`의 `NEXT_PUBLIC_KAKAO_MAP_KEY`를 확인하고, 카카오 콘솔에서
              `http://localhost:3000`을 허용 도메인으로 등록해주세요.
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleMoveToUser}
        disabled={!userLocation}
        className="absolute bottom-24 right-5 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="내 위치로 이동"
      >
        <LocateFixed className="h-5 w-5" />
      </button>

      <div className="absolute bottom-4 left-0 right-0 z-10 px-4">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-3xl bg-white/90 p-4 text-slate-900 shadow-xl backdrop-blur sm:flex-row">
          <div className="flex-1">
            <p className="text-xs text-slate-500">선택된 스팟</p>
            <p className="text-base font-semibold">
              {selectedSpot?.name ?? "스팟을 선택하세요"}
            </p>
            {selectedSpot && (
              <p className="text-xs text-slate-500">
                {selectedSpot.category} · {selectedSpot.address}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Sheet open={isReportOpen} onOpenChange={setIsReportOpen}>
              <SheetTrigger asChild>
                <Button className="rounded-full">제보하기</Button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="h-[85vh] overflow-y-auto"
                onInteractOutside={(event) => {
                  if (isReportMapOpen) {
                    event.preventDefault();
                  }
                }}
              >
                <SheetHeader>
                  <SheetTitle>스팟 제보</SheetTitle>
                </SheetHeader>
                <div className="space-y-6 px-4 pb-10">
                  <Card>
                    <CardHeader>
                      <CardTitle>카테고리와 위치를 선택하세요</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-2">
                        <Label htmlFor="report-category">카테고리</Label>
                        <Select
                          value={reportCategory}
                          onValueChange={(value) => {
                            setReportCategory(value);
                            setReportStatus("idle");
                          }}
                        >
                          <SelectTrigger id="report-category">
                            <SelectValue placeholder="카테고리를 선택하세요" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories
                              .filter((category) => category !== "전체")
                              .map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                        아래 지도에서 위치를 클릭해 핀을 찍어주세요.
                        {reportLocation ? (
                          <p className="mt-2 text-xs text-slate-500">
                            선택된 위치: {reportLocation.lat.toFixed(5)},{" "}
                            {reportLocation.lng.toFixed(5)}
                          </p>
                        ) : (
                          <p className="mt-2 text-xs text-slate-500">
                            아직 위치가 선택되지 않았습니다.
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>좌표를 찍을 때 버튼을 눌러주세요.</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleOpenReportMap}
                        >
                          좌표 찍기
                        </Button>
                      </div>
                      <form className="space-y-3" onSubmit={handleReportSubmit}>
                        <Button
                          type="submit"
                          disabled={
                            !reportCategory.trim() ||
                            !reportLocation ||
                            reportStatus === "saving"
                          }
                          className="w-full"
                        >
                          {reportStatus === "saving" ? "등록 중..." : "제보 등록"}
                        </Button>
                        {reportStatus === "error" && (
                          <p className="text-sm text-rose-500">
                            카테고리와 위치를 모두 선택해주세요.
                          </p>
                        )}
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </SheetContent>
            </Sheet>

            <Sheet open={isReviewOpen} onOpenChange={setIsReviewOpen}>
              <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>후기 등록</SheetTitle>
                </SheetHeader>
                <div className="space-y-6 px-4 pb-10">
                  {!selectedSpot ? (
                    <Card>
                      <CardHeader>
                        <CardTitle>스팟을 선택해주세요</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-500">
                          지도나 목록에서 스팟을 선택한 뒤 후기를 남길 수 있습니다.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>{selectedSpot.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-slate-500">
                          {selectedSpot.category} · {selectedSpot.address}
                        </p>
                        {!isSupabaseReady ? (
                          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                            Supabase 환경변수가 설정되지 않았습니다. `.env.local`에
                            `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`를
                            추가해주세요.
                          </div>
                        ) : (
                          <form className="space-y-4" onSubmit={handleReviewSubmit}>
                            <div className="grid gap-2">
                              <Label htmlFor="author">작성자</Label>
                              <Input
                                id="author"
                                value={reviewForm.author}
                                onChange={(event) =>
                                  setReviewForm((prev) => ({
                                    ...prev,
                                    author: event.target.value,
                                  }))
                                }
                                placeholder="이름 또는 닉네임"
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="rating">평점</Label>
                              <Select
                                value={reviewForm.rating}
                                onValueChange={(value) =>
                                  setReviewForm((prev) => ({ ...prev, rating: value }))
                                }
                              >
                                <SelectTrigger id="rating">
                                  <SelectValue placeholder="평점을 선택하세요" />
                                </SelectTrigger>
                                <SelectContent>
                                  {["5", "4", "3", "2", "1"].map((value) => (
                                    <SelectItem key={value} value={value}>
                                      {value}점
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="comment">후기</Label>
                              <Textarea
                                id="comment"
                                value={reviewForm.comment}
                                onChange={(event) =>
                                  setReviewForm((prev) => ({
                                    ...prev,
                                    comment: event.target.value,
                                  }))
                                }
                                placeholder="맛, 분위기, 추천 메뉴 등을 적어주세요."
                                rows={4}
                              />
                            </div>
                            <Button
                              type="submit"
                              disabled={submitStatus === "saving"}
                              className="w-full"
                            >
                              {submitStatus === "saving" ? "등록 중..." : "후기 등록"}
                            </Button>
                            {submitStatus === "error" && (
                              <p className="text-sm text-rose-500">
                                등록에 실패했습니다. 잠시 후 다시 시도해주세요.
                              </p>
                            )}
                          </form>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {selectedSpot && (
                    <Card>
                      <CardHeader>
                        <CardTitle>최근 후기</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {!isSupabaseReady ? (
                          <p className="text-sm text-slate-500">
                            Supabase 연결 후 후기를 확인할 수 있습니다.
                          </p>
                        ) : reviewStatus === "loading" ? (
                          <p className="text-sm text-slate-500">불러오는 중...</p>
                        ) : reviewStatus === "error" ? (
                          <p className="text-sm text-rose-500">후기 조회에 실패했습니다.</p>
                        ) : reviews.length === 0 ? (
                          <p className="text-sm text-slate-500">아직 등록된 후기가 없습니다.</p>
                        ) : (
                          <div className="space-y-4">
                            {reviews.map((review) => (
                              <div
                                key={review.id}
                                className="rounded-xl border border-slate-200 p-3"
                              >
                                <div className="flex items-center justify-between text-sm font-semibold">
                                  <span>{review.author}</span>
                                  <span className="text-slate-500">{review.rating}점</span>
                                </div>
                                <p className="mt-2 text-sm text-slate-600">
                                  {review.comment}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <Sheet open={isBrowseOpen} onOpenChange={setIsBrowseOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-full">
                  목록/카테고리
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>스낵 스팟 탐색</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-10">
                  <Tabs defaultValue="list" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="list">목록</TabsTrigger>
                      <TabsTrigger value="category">카테고리</TabsTrigger>
                    </TabsList>
                    <TabsContent value="list" className="mt-4 space-y-3">
                      {!isSupabaseReady ? (
                        <p className="text-sm text-slate-500">
                          Supabase 환경변수가 설정되지 않았습니다.
                        </p>
                      ) : spotStatus === "loading" ? (
                        <p className="text-sm text-slate-500">스팟을 불러오는 중...</p>
                      ) : spotStatus === "error" ? (
                        <p className="text-sm text-rose-500">스팟을 불러오지 못했습니다.</p>
                      ) : enrichedSpots.length === 0 ? (
                        <p className="text-sm text-slate-500">등록된 스팟이 없습니다.</p>
                      ) : (
                        enrichedSpots.map((spot) => (
                          <Card
                            key={spot.id}
                            className={`border transition ${
                              selectedId === spot.id
                                ? "border-slate-900 bg-slate-900 text-white"
                                : "border-slate-200"
                            }`}
                          >
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <span>{spot.name}</span>
                                {!spot.hasReviews && (
                                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                    NEW!
                                  </span>
                                )}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              <p
                                className={
                                  selectedId === spot.id ? "text-white/80" : "text-slate-500"
                                }
                              >
                                {spot.category} · {spot.address}
                              </p>
                              <div className="flex items-center justify-between">
                                <span>
                                  {spot.hasReviews || spot.resolvedRating > 0
                                    ? `평점 ${spot.resolvedRating.toFixed(1)}`
                                    : "평점 없음"}
                                </span>
                                <span
                                  className={
                                    selectedId === spot.id ? "text-white/70" : "text-slate-400"
                                  }
                                >
                                  {spot.price}
                                </span>
                              </div>
                              <Button
                                size="sm"
                                variant={selectedId === spot.id ? "secondary" : "outline"}
                                onClick={() => {
                                  setSelectedId(spot.id);
                                  setIsBrowseOpen(false);
                                  setIsReviewOpen(true);
                                }}
                              >
                                후기 보기/등록
                              </Button>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </TabsContent>
                    <TabsContent value="category" className="mt-4">
                      {!isSupabaseReady ? (
                        <p className="text-sm text-slate-500">
                          Supabase 환경변수가 설정되지 않았습니다.
                        </p>
                      ) : spotStatus === "loading" ? (
                        <p className="text-sm text-slate-500">카테고리를 불러오는 중...</p>
                      ) : spotStatus === "error" ? (
                        <p className="text-sm text-rose-500">
                          카테고리를 불러오지 못했습니다.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {categories.map((category) => (
                            <Button
                              key={category}
                              variant={category === activeCategory ? "default" : "outline"}
                              className="rounded-full"
                              onClick={() => setActiveCategory(category)}
                            >
                              {category}
                            </Button>
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  );
}
