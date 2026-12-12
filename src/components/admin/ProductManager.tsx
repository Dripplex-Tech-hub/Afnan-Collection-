import { useCallback, useEffect, useRef, useState } from "react";
import { uniqueVariantOptions, variantCombinationKey } from "@/lib/variant-options";
import { apiCall } from "@/lib/store";
import type { Product, ProductVariant, AgeGroup, CategorySlug } from "@/lib/catalog";
import { AGE_GROUPS, formatNaira } from "@/lib/catalog";
import { nairaToKobo, optimizeProductPhoto, productCardPhoto } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminImage } from "./AdminImage";
type Variant = ProductVariant & { lowStock: number };
type Managed = Omit<Product, "variants"> & {
  status: "draft" | "active" | "archived";
  variants: Variant[];
};
const field = "min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2";
function BulkVariants({ productId, onSaved }: { productId: string; onSaved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const options = (input: string) =>
    uniqueVariantOptions(
      input
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    );
  const colorOptions = options(colors);
  const sizeOptions = options(sizes);
  const combinations =
    colorOptions.length || sizeOptions.length
      ? (colorOptions.length || 1) * (sizeOptions.length || 1)
      : 0;
  return (
    <form
      className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        const form = new FormData(event.currentTarget);
        try {
          const result = await apiCall<{ added: number }>("/admin/variants/bulk", {
            method: "POST",
            body: JSON.stringify({
              productId,
              colors: colorOptions,
              sizes: sizeOptions,
              excluded: excluded.map((key) => JSON.parse(key)),
              priceKobo: nairaToKobo(String(form.get("price"))),
            }),
          });
          setFeedback(
            `Added ${result.added} options. Set stock in Inventory and edit individual prices as needed.`,
          );
          onSaved();
        } catch (error) {
          setFeedback((error as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <Label htmlFor="bulk-colors">Available colours (comma-separated)</Label>
        <Input
          id="bulk-colors"
          value={colors}
          maxLength={1000}
          onChange={(event) => {
            setColors(event.target.value);
            setExcluded([]);
          }}
        />
      </div>
      <div>
        <Label htmlFor="bulk-sizes">Available sizes (comma-separated)</Label>
        <Input
          id="bulk-sizes"
          value={sizes}
          maxLength={1000}
          onChange={(event) => {
            setSizes(event.target.value);
            setExcluded([]);
          }}
        />
      </div>
      <div>
        <Label htmlFor="bulk-price">Starting price (₦)</Label>
        <Input id="bulk-price" name="price" inputMode="decimal" required />
      </div>
      {combinations > 30 ? (
        <p role="status" className="sm:col-span-2">
          Add up to 30 combinations at a time.
        </p>
      ) : null}
      {combinations > 0 && combinations <= 30 ? (
        <fieldset className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
          <legend>Combinations to add</legend>
          {(colorOptions.length ? colorOptions : [""]).flatMap((color) =>
            (sizeOptions.length ? sizeOptions : [""]).map((size) => {
              const key = variantCombinationKey(color, size);
              return (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!excluded.includes(key)}
                    onChange={(event) => {
                      setExcluded((previous) =>
                        event.target.checked
                          ? previous.filter((item) => item !== key)
                          : [...previous, key],
                      );
                    }}
                  />
                  {[color, size].filter(Boolean).join(" / ")}
                </label>
              );
            }),
          )}
        </fieldset>
      ) : null}
      <Button
        disabled={
          busy || combinations === 0 || combinations > 30 || excluded.length === combinations
        }
      >
        {busy ? "Adding…" : "Add combinations"}
      </Button>
      {feedback ? (
        <p role="status" className="sm:col-span-2">
          {feedback}
        </p>
      ) : null}
    </form>
  );
}
function VariantEditor({
  productId,
  variant,
  photos,
  onSaved,
  onError,
}: {
  productId: string;
  variant: Variant | null;
  photos: Product["images"];
  onSaved: () => void;
  onError: (s: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  // Feedback stays next to this form: on a phone the product's alert is far above, off-screen.
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const sending = useRef(false);
  return (
    <form
      key={variant?.id ?? "new"}
      className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sending.current) return;
        sending.current = true;
        setBusy(true);
        setMessage(null);
        const form = e.currentTarget;
        const f = new FormData(form);
        try {
          const sale = String(f.get("sale") ?? "").trim();
          await apiCall("/admin/variants", {
            method: "POST",
            body: JSON.stringify({
              ...(variant ? { id: variant.id } : {}),
              productId,
              sku: f.get("sku"),
              photoUrl: f.get("photoUrl") || null,
              size: f.get("size"),
              color: f.get("color"),
              priceKobo: nairaToKobo(String(f.get("price"))),
              salePriceKobo: sale ? nairaToKobo(sale) : null,
              openingStock: variant ? 0 : Number(f.get("opening")),
              lowStock: Number(f.get("lowStock")),
            }),
          });
          form.reset();
          setMessage({ ok: true, text: variant ? "Option saved." : "Option added." });
          onSaved();
        } catch (e) {
          const text = (e as Error).message;
          setMessage({ ok: false, text });
          onError(text);
        } finally {
          sending.current = false;
          setBusy(false);
        }
      }}
    >
      <h4 className="text-lg font-semibold sm:col-span-2">
        {variant ? "Edit size / colour" : "Add a size / colour"}
      </h4>
      {[
        [
          "sku",
          "Unique SKU",
          variant?.sku ?? `AC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        ],
        ["size", "Size", variant?.size ?? ""],
        ["color", "Colour", variant?.color ?? ""],
        [
          "price",
          "Regular price (₦)",
          variant ? String((variant.regularPriceKobo ?? variant.priceKobo) / 100) : "",
        ],
        [
          "sale",
          "Promotional price (₦, optional)",
          variant?.salePriceKobo ? String(variant.salePriceKobo / 100) : "",
        ],
        ["lowStock", "Alert when stock is at or below", String(variant?.lowStock ?? 3)],
        ...(!variant ? [["opening", "Opening stock quantity", "0"]] : []),
      ].map(([name, label, value]) => (
        <div key={name}>
          <Label htmlFor={`variant-${name}`}>{label}</Label>
          <Input
            id={`variant-${name}`}
            name={name}
            required={["sku", "price", "lowStock", "opening"].includes(name ?? "")}
            inputMode={["price", "sale"].includes(name ?? "") ? "decimal" : undefined}
            type={["lowStock", "opening"].includes(name ?? "") ? "number" : "text"}
            min={["lowStock", "opening"].includes(name ?? "") ? 0 : undefined}
            defaultValue={value}
          />
        </div>
      ))}
      <div>
        <Label htmlFor="variant-photo">Variant photograph (optional)</Label>
        <select
          id="variant-photo"
          name="photoUrl"
          className={field}
          defaultValue={variant?.photoUrl ?? ""}
        >
          <option value="">Use product gallery</option>
          {photos.map((photo, index) => (
            <option key={photo.url} value={photo.url}>
              {photo.alt || `Photo ${index + 1}`}
            </option>
          ))}
        </select>
      </div>
      <Button disabled={busy}>{busy ? "Saving…" : "Save option"}</Button>
      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          data-variant-feedback
          className={`self-center text-sm ${message.ok ? "font-medium text-foreground" : "text-destructive"}`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
function ProductEditor({
  initial,
  categories,
  onSaved,
  onClose,
}: {
  initial: Managed | null;
  categories: { slug: CategorySlug; label: string }[];
  onSaved: (id: string) => Promise<void>;
  onClose: () => void;
}) {
  const [id, setId] = useState(initial?.id ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [images, setImages] = useState(initial?.images ?? []);
  const [ages, setAges] = useState<AgeGroup[]>(initial?.ageGroups ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  // Blocks a second submit before React re-renders the disabled button (a double tap on "Save
  // product" for a new product would otherwise create it twice).
  const sending = useRef(false);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [variants, setVariants] = useState(initial?.variants ?? []);
  async function reload() {
    const rows = await apiCall<Managed[]>("/admin/products");
    setVariants(rows.find((p) => p.id === id)?.variants ?? []);
    setSelectedVariant(null);
    await onSaved(id);
  }
  return (
    <section className="space-y-5 rounded-xl border bg-card p-4 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">{id ? "Edit product" : "New product"}</h2>
        <Button variant="outline" onClick={onClose}>
          Back to products
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (sending.current) return;
          sending.current = true;
          setBusy(true);
          setError("");
          setSaved("");
          const f = new FormData(e.currentTarget);
          try {
            const result = await apiCall<{ id: string }>("/admin/products", {
              method: "POST",
              body: JSON.stringify({
                ...(id ? { id } : {}),
                name: f.get("name"),
                slug: f.get("slug"),
                category: f.get("category"),
                description: f.get("description"),
                status: f.get("status"),
                ageGroups: ages,
                images,
                featured: f.has("featured"),
                seasonal: f.has("seasonal"),
                ageGuidance: f.get("ageGuidance"),
                safetyNotes: f.get("safetyNotes"),
              }),
            });
            setId(result.id);
            await onSaved(result.id);
            setSaved(
              id
                ? "Product saved."
                : "Product saved. Add its prices, sizes, colours and stock below.",
            );
          } catch (e) {
            setError((e as Error).message);
          } finally {
            sending.current = false;
            setBusy(false);
          }
        }}
      >
        <div>
          <Label htmlFor="product-name">Product name</Label>
          <Input
            id="product-name"
            value={name}
            onChange={(e) => {
              const value = e.target.value;
              setName(value);
              if (!slugEdited)
                setSlug(
                  value
                    .toLowerCase()
                    .normalize("NFKD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                );
            }}
            name="name"
            required
          />
        </div>
        <div>
          <Label htmlFor="product-slug">Product link name</Label>
          <Input
            id="product-slug"
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="e.g. cotton-baby-romper"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value);
            }}
          />
        </div>
        <div>
          <Label htmlFor="product-category">Category</Label>
          <select
            id="product-category"
            name="category"
            className={field}
            required
            defaultValue={initial?.category ?? ""}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="product-status">Visibility</Label>
          <select
            id="product-status"
            name="status"
            className={field}
            defaultValue={initial?.status ?? "draft"}
          >
            <option value="draft">Draft — hidden from shoppers</option>
            <option value="active">Published — available in the shop</option>
            <option value="archived">Archived — hidden, records retained</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="product-description">Description</Label>
          <textarea
            id="product-description"
            name="description"
            className={field}
            rows={4}
            defaultValue={initial?.description}
          />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 font-semibold">Age groups</legend>
          <div className="flex flex-wrap gap-4">
            {AGE_GROUPS.map((a) => (
              <label key={a.slug} className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={ages.includes(a.slug)}
                  onChange={(e) =>
                    setAges((previous) =>
                      e.target.checked
                        ? [...previous, a.slug]
                        : previous.filter((x) => x !== a.slug),
                    )
                  }
                />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-5 sm:col-span-2">
          {[
            ["featured", "Featured on homepage"],
            ["seasonal", "Seasonal collection"],
          ].map(([name, label]) => (
            <label key={name} className="flex min-h-11 items-center gap-2">
              <input
                name={name}
                type="checkbox"
                defaultChecked={name === "featured" ? initial?.featured : initial?.seasonal}
              />
              {label}
            </label>
          ))}
        </div>
        <div>
          <Label htmlFor="product-age-guidance">Factual age guidance (optional)</Label>
          <textarea
            className={field}
            id="product-age-guidance"
            name="ageGuidance"
            defaultValue={initial?.ageGuidance}
          />
        </div>
        <div>
          <Label htmlFor="product-safety">Factual safety information (optional)</Label>
          <textarea
            className={field}
            id="product-safety"
            name="safetyNotes"
            defaultValue={initial?.safetyNotes}
          />
        </div>
        <section className="space-y-4 sm:col-span-2" aria-labelledby="product-photos">
          <h3 id="product-photos" className="text-base font-medium">
            Photographs
          </h3>
          <p className="text-sm text-muted-foreground">
            Add up to 12 JPG, PNG or WebP files. Photos are resized to at most 1600 pixels and
            optimized for mobile. The first photo is the main image.
          </p>
          <Label htmlFor="product-photos-upload">Upload product photographs</Label>
          <input
            id="product-photos-upload"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            className="block w-full"
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.currentTarget.value = "";
              if (images.length + files.length > 12) {
                setError("Use no more than 12 photographs.");
                return;
              }
              setBusy(true);
              setError("");
              const upload = async (blob: Blob) => {
                const response = await fetch("/api/admin/media", {
                  method: "POST",
                  body: blob,
                  headers: { "Content-Type": "image/webp" },
                });
                const data = (await response.json()) as { url: string; error?: string };
                if (!response.ok) throw new Error(data.error ?? "Upload failed");
                return data.url;
              };
              let added = 0;
              try {
                for (const file of files) {
                  const url = await upload(await optimizeProductPhoto(file));
                  const thumb = await upload(await productCardPhoto(file));
                  // Keep each photo as soon as it is stored, so a later failure in the same
                  // selection does not discard the ones that already uploaded.
                  setImages((previous) => [
                    ...previous,
                    { url, thumb, alt: initial?.name ?? "Product photograph" },
                  ]);
                  added++;
                }
              } catch (e) {
                const message = (e as Error).message;
                setError(
                  added
                    ? `${added} of ${files.length} photos added. The rest did not upload: ${message}`
                    : message,
                );
              } finally {
                setBusy(false);
              }
            }}
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image, index) => (
              <li key={image.url} className="space-y-3 rounded-xl border p-3">
                <AdminImage
                  url={image.url}
                  alt={image.alt}
                  className="aspect-square w-full rounded-lg object-contain"
                />
                <Label htmlFor={`image-alt-${index}`}>Photo description</Label>
                <Input
                  id={`image-alt-${index}`}
                  required
                  value={image.alt}
                  onChange={(e) =>
                    setImages((previous) =>
                      previous.map((im, i) => (i === index ? { ...im, alt: e.target.value } : im)),
                    )
                  }
                />
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      [-1, "Move earlier", index === 0],
                      [1, "Move later", index === images.length - 1],
                    ] as const
                  ).map(([step, label, disabled]) => (
                    <Button
                      key={label}
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      aria-label={`${label}: photo ${index + 1} of ${images.length}`}
                      onClick={() =>
                        setImages((previous) => {
                          const next = [...previous];
                          [next[index], next[index + step]] = [next[index + step]!, next[index]!];
                          return next;
                        })
                      }
                    >
                      {label}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={index === 0}
                    onClick={() =>
                      setImages((previous) => [
                        previous[index]!,
                        ...previous.filter((_, i) => i !== index),
                      ])
                    }
                  >
                    {index === 0 ? "Main image" : "Make main image"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setImages((previous) => previous.filter((_, i) => i !== index))}
                  >
                    Remove from product
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button disabled={busy}>{busy ? "Working…" : "Save product"}</Button>
          {saved && (
            <p role="status" data-product-saved className="text-sm font-medium text-foreground">
              {saved}
            </p>
          )}
        </div>
      </form>
      {id ? (
        <section className="space-y-4 border-t pt-5">
          <h3 className="text-base font-medium">Prices, sizes, colours and stock</h3>
          <BulkVariants productId={id} onSaved={() => void reload()} />
          <ul className="space-y-3">
            {variants.map((v) => (
              <li
                key={v.id}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary p-3"
              >
                <span>
                  {[
                    v.sku,
                    [v.size, v.color].filter(Boolean).join(" / "),
                    formatNaira(v.priceKobo),
                    `${v.stock ?? 0} available`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <Button variant="outline" onClick={() => setSelectedVariant(v)}>
                  Edit option
                </Button>
              </li>
            ))}
          </ul>
          <VariantEditor
            key={selectedVariant?.id ?? "new"}
            productId={id}
            variant={selectedVariant}
            photos={images}
            onSaved={() => void reload()}
            onError={setError}
          />
          <Button variant="outline" onClick={() => setSelectedVariant(null)}>
            Add another option
          </Button>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">
          Save the product first, then add its prices, sizes, colours and opening stock below.
        </p>
      )}
    </section>
  );
}
export function ProductManager({
  startNew = false,
  onStarted,
}: {
  // Open the "New product" editor immediately (dashboard "Add product" shortcut).
  startNew?: boolean;
  onStarted?: () => void;
} = {}) {
  const [products, setProducts] = useState<Managed[]>([]);
  const [categories, setCategories] = useState<{ slug: CategorySlug; label: string }[]>([]);
  const [selected, setSelected] = useState<Managed | null | undefined>(startNew ? null : undefined);
  useEffect(() => {
    if (startNew) onStarted?.();
  }, [startNew, onStarted]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const needle = query.trim().toLowerCase();
  const shown = products.filter(
    (p) =>
      (statusFilter === "all" || p.status === statusFilter) &&
      (categoryFilter === "all" || p.category === categoryFilter) &&
      (!needle ||
        p.name.toLowerCase().includes(needle) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(needle))),
  );
  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([
        apiCall<Managed[]>("/admin/products"),
        apiCall<typeof categories>("/categories"),
      ]);
      setProducts(p);
      setCategories(c);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <div className="space-y-5">
      {error && <p role="alert">{error}</p>}
      {selected !== undefined ? (
        <ProductEditor
          key={selected?.id ?? "new"}
          initial={selected}
          categories={categories}
          onClose={() => {
            setSelected(undefined);
            void load();
          }}
          onSaved={async () => {
            await load();
          }}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <Button onClick={() => setSelected(null)}>Add product</Button>
            {products.length > 0 && (
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-1 sm:justify-end">
                <Input
                  type="search"
                  aria-label="Search products by name or SKU"
                  placeholder="Search name or SKU"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="col-span-2 sm:w-56"
                />
                <select
                  aria-label="Filter by visibility"
                  className="h-10 rounded-md border bg-background px-2 text-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All visibility</option>
                  <option value="active">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <select
                  aria-label="Filter by category"
                  className="h-10 rounded-md border bg-background px-2 text-sm"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All categories</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <ul className="grid gap-3 md:grid-cols-2" data-product-list>
            {shown.map((p) => (
              <li key={p.id} className="space-y-2 rounded-xl border bg-card p-4">
                <div className="flex items-start gap-3">
                  {p.images[0] && (
                    <AdminImage
                      url={p.images[0].url}
                      className="size-14 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-medium">{p.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {{ active: "Published", draft: "Draft", archived: "Archived" }[p.status]} ·{" "}
                      {p.variants.length} option{p.variants.length === 1 ? "" : "s"} ·{" "}
                      {p.variants.reduce((sum, v) => sum + (v.stock ?? 0), 0)} in stock
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setSelected(p)}>
                    Edit product
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      if (
                        !window.confirm(
                          `Delete ${p.name}? It will disappear from the catalog. Historical orders are kept.`,
                        )
                      )
                        return;
                      try {
                        await apiCall(`/admin/products/${p.id}`, { method: "DELETE" });
                        await load();
                      } catch (e) {
                        setError((e as Error).message);
                      }
                    }}
                  >
                    Delete product
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {!products.length && <p>No products yet. Add your first genuine product above.</p>}
          {products.length > 0 && !shown.length && (
            <p className="text-sm text-muted-foreground">No products match these filters.</p>
          )}
        </>
      )}
    </div>
  );
}
export function InventoryManager() {
  const [products, setProducts] = useState<Managed[]>([]);
  const [error, setError] = useState("");
  const [movements, setMovements] = useState<
    { id: number; variant_id: string; delta: number; reason: string; created_at: number }[]
  >([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([
        apiCall<Managed[]>("/admin/products"),
        apiCall<typeof movements>("/admin/inventory"),
      ]);
      setProducts(p);
      setMovements(m);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <section className="space-y-5 rounded-xl border bg-card p-4 md:p-6">
      <h2 className="text-lg font-medium">Adjust stock</h2>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const f = new FormData(e.currentTarget);
          try {
            await apiCall("/admin/inventory", {
              method: "POST",
              body: JSON.stringify({
                variantId: f.get("variant"),
                delta: Number(f.get("quantity")) * (f.get("operation") === "remove" ? -1 : 1),
                reason: f.get("reason"),
              }),
            });
            setNotice("Stock updated and movement recorded.");
            await load();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="sm:col-span-2">
          <Label htmlFor="stock-product">Product and option</Label>
          <select className={field} id="stock-product" name="variant" required defaultValue="">
            <option value="">Select a product option</option>
            {products.flatMap((p) =>
              p.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {p.name} — {v.sku} — {v.stock ?? 0} available
                </option>
              )),
            )}
          </select>
        </div>
        <div>
          <Label htmlFor="stock-operation">Operation</Label>
          <select className={field} id="stock-operation" name="operation">
            <option value="add">Add stock</option>
            <option value="remove">Remove stock</option>
          </select>
        </div>
        <div>
          <Label htmlFor="stock-quantity">Quantity</Label>
          <Input id="stock-quantity" name="quantity" type="number" min={1} max={100000} required />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="stock-reason">Reason</Label>
          <Input
            id="stock-reason"
            name="reason"
            minLength={3}
            maxLength={200}
            required
            placeholder="e.g. goods received, damaged item, count correction"
          />
        </div>
        <Button disabled={busy}>Record stock movement</Button>
      </form>
      <section className="border-t pt-5" aria-labelledby="stock-ledger">
        <h3 id="stock-ledger" className="mb-3 text-base font-medium">
          Inventory movements
        </h3>
        <ul className="space-y-3">
          {movements
            .slice()
            .reverse()
            .map((m) => (
              <li key={m.id} className="rounded-xl bg-secondary p-3 text-sm">
                <p className="font-semibold">
                  {products.flatMap((p) => p.variants).find((v) => v.id === m.variant_id)?.sku ??
                    "Archived SKU"}
                  : {m.delta > 0 ? "+" : ""}
                  {m.delta}
                </p>
                <p>{m.reason}</p>
                <p className="text-muted-foreground">
                  {new Date(m.created_at * 1000).toLocaleString("en-NG", {
                    timeZone: "Africa/Lagos",
                  })}
                </p>
              </li>
            ))}
        </ul>
        {!movements.length && <p>No stock movements yet.</p>}
      </section>
    </section>
  );
}
