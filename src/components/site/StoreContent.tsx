import { AdvertisingSlideshow } from "@/components/site/AdvertisingSlideshow";
import { useEffect, useState } from "react";
import { apiCall } from "@/lib/store";
interface Store {
  content: { key: string; value: string }[];
  banners: { id: string; title: string; href: string; image_url: string }[];
}
export function StoreContent({ name, fallback }: { name: string; fallback: string }) {
  const [text, setText] = useState(fallback);
  useEffect(() => {
    apiCall<Store>("/store")
      .then((s) => setText(s.content.find((c) => c.key === name)?.value || fallback))
      .catch(() => {});
  }, [name, fallback]);
  return <span className="whitespace-pre-line">{text}</span>;
}
export function StoreBanners() {
  const [banners, setBanners] = useState<Store["banners"]>([]);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      apiCall<Store>("/store")
        .then((s) => {
          if (active) setBanners(s.banners);
        })
        .catch(() => {});
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  return (
    <div>
      <AdvertisingSlideshow
        slides={banners.flatMap((banner) =>
          banner.image_url
            ? [{ id: banner.id, url: banner.image_url, alt: banner.title, href: banner.href }]
            : [],
        )}
      />
      {banners
        .filter((banner) => !banner.image_url)
        .map((banner) => (
          <a
            key={banner.id}
            href={banner.href}
            className="mt-3 block rounded-2xl bg-secondary p-4 font-display"
          >
            {banner.title}
          </a>
        ))}
    </div>
  );
}
