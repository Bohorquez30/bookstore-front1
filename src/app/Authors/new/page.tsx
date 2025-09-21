"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewAuthorPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !birthDate.trim() || !description.trim() || !image.trim()) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = { name, birthDate, description, image };
      const res = await fetch("http://127.0.0.1:8080/api/authors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("No se pudo crear el autor.");
      router.push("/Authors");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al crear.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">Crear usuario</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block">
          <span className="text-sm">Nombre</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full p-2 outline-none bg-white"
            placeholder="Ada Lovelace"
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
            placeholder="https://..."
          />
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-black text-white disabled:opacity-60"
          >
            {submitting ? "Guardando…" : "Guardar"}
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
