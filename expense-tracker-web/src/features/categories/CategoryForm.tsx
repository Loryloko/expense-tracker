import { useState, type FormEvent } from "react";

type Props = {
  onAdd: (name: string) => Promise<boolean>;
};

export default function CategoryForm({ onAdd }: Props) {
  const [name, setName] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await onAdd(name);
    if (ok) setName("");
  }

  return (
    <>
      <h2>Nuova categoria</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Nome categoria"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit">Aggiungi</button>
      </form>
    </>
  );
}