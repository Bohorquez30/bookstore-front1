"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Author {
  id: number | string;
  name: string;
  birthDate: string;
  description: string;
  image: string;
}

export default function EditAuthorPage() {
  const router = useRouter();
  const params = useParams();
  const idParam = useMemo(() => {
    const raw = (params as Record<string, unknown>)?.id;
    if (Array.isArray(raw)) return raw[0];
    if (typeof raw === "string" && raw.trim()) return raw.trim();
    return undefined;
  }, [params]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  useEffect(() => {
    if (!idParam) {
      setError("No se encontró el ID en la URL.");
      return;
    }
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `http://127.0.0.1:8080/api/authors/${encodeURIComponent(idParam)}`
        );
        if (!res.ok) throw new Error(`No se pudo cargar el autor ${idParam}.`);
        const data: Partial<Author> = await res.json();
        setName(data.name ?? "");
        const rawDate = data.birthDate ?? "";
        setBirthDate(rawDate ? rawDate.slice(0, 10) : "");
        setDescription(data.description ?? "");
        setImage(data.image ?? "");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error al cargar.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [idParam]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!idParam) {
      setError("No se encontró el ID en la URL.");
      return;
    }
    if (!name.trim() || !birthDate.trim() || !description.trim() || !image.trim()) {
      setError("Todos los campos son obligatorios.");
      return;
    }
    try {
      setSaving(true);
      const payload = { name, birthDate, description, image };
      const res = await fetch(
        `http://127.0.0.1:8080/api/authors/${encodeURIComponent(idParam)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error("No se pudo actualizar el autor.");
      router.push("/Authors");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al actualizar.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="p-6">Cargando autor…</main>;

  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">Editar usuario #{idParam}</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block">
          <span className="text-sm">Nombre</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full p-2 outline-none bg-white"
          />
        </label>

        <label className="block">
          <span className="text-sm">Fecha de nacimiento</span>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="mt-1 w-full p-2 outline-none bg-white"
          />
        </label>

        <label className="block">
          <span className="text-sm">Descripción</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full p-2 outline-none bg-white min-h-[100px]"
          />
        </label>

        <label className="block">
          <span className="text-sm">Imagen (URL)</span>
          <input
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="mt-1 w-full p-2 outline-none bg-white"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-black text-white disabled:opacity-60"
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/Authors")}
            className="px-4 py-2"
          >
            Cancelar
          </button>
        </div>
      </form>
    </main>
  );
}

