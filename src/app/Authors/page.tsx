"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Author {
  id?: number | string;
  authorId?: number | string;
  authorID?: number | string;
  name: string;
  birthDate?: string;
  description?: string;
  image?: string;      
  email?: string;
}

type IdLike = number | string | undefined | null;
const getId = (a: { id?: IdLike; authorId?: IdLike; authorID?: IdLike }) =>
  a.id ?? a.authorId ?? a.authorID;

// iniciales
function Initials({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const ini = parts.map(p => p[0]?.toUpperCase() ?? "").join("");
  return (
    <div className="h-16 w-16 rounded bg-gray-200 grid place-items-center text-sm text-gray-700">
      {ini || "?"}
    </div>
  );
}

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://127.0.0.1:8080/api/authors");
        if (!res.ok) throw new Error("No se pudo cargar /api/authors");
        const data = await res.json();
        setAuthors(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleDelete(idRaw: number | string) {
    const id = String(idRaw);
    setDeleting(s => new Set(s).add(id));
    try {
      const res = await fetch(
        `http://127.0.0.1:8080/api/authors/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("No se pudo eliminar el autor.");
      setAuthors(old => old.filter(a => String(getId(a)) !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al eliminar.");
    } finally {
      setDeleting(s => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }
  }

  if (loading) return <main className="p-6">Cargando autores…</main>;

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Autores</h1>
        <Link href="/Authors/new" className="text-blue-600 hover:underline">
          + Crear usuario
        </Link>
      </header>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {authors.length === 0 ? (
        <p>No hay autores registrados.</p>
      ) : (
        <ul className="space-y-3">
          {authors.map(a => {
            const id = getId(a);
            const idStr = String(id ?? "");
            const isDeleting = id ? deleting.has(idStr) : false;

            return (
              <li key={idStr || Math.random()} className="py-2">
                <div className="flex items-start justify-between gap-3">
                  {/* Avatar / Imagen */}
                  <div className="shrink-0">
                    {a.image ? (
                      <img
                        src={a.image}
                        alt={a.name}
                        loading="lazy"
                        className="h-16 w-16 rounded object-cover"
                      />
                    ) : (
                      <Initials name={a.name} />
                    )}
                  </div>

                  {/* Datos */}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{a.name}</p>
                    {a.birthDate && (
                      <p className="text-xs text-gray-600">
                        Nacimiento: {a.birthDate.slice(0, 10)}
                      </p>
                    )}
                    {a.email && (
                      <p className="text-xs text-gray-600">Email: {a.email}</p>
                    )}
                    {a.description && (
                      <p className="text-sm text-gray-800">{a.description}</p>
                    )}
                    {}
                    {a.image && (
                      <p className="text-[11px] text-gray-500 break-all">
                        img: {a.image}
                      </p>
                    )}
                    <p className="text-[11px] text-gray-500">ID: {idStr || "—"}</p>
                  </div>

                  {/* Acciones */}
                  <div className="shrink-0 flex gap-2">
                    {id != null ? (
                      <>
                        <Link
                          href={`/Authors/${encodeURIComponent(idStr)}/edit`}
                          className="text-sm text-blue-700 hover:underline"
                        >
                          Editar
                        </Link>
                        <button
                          onClick={() => handleDelete(idStr)}
                          disabled={isDeleting}
                          className="text-sm text-red-700 disabled:opacity-60"
                          title="Eliminar autor"
                        >
                          {isDeleting ? "Eliminando…" : "Eliminar"}
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-gray-500">Sin ID</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
