"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type FileObject = { id: string; path: string; ownerType: string; ownerId: string; mime: string; size: number };

export default function FilesPage() {
  const [files, setFiles] = useState<FileObject[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ownerType, setOwnerType] = useState("CLIENT");
  const [ownerId, setOwnerId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function load() {
    setError(null);
    try {
      // No list API yet; rely on DB? Placeholder: do nothing
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function upload() {
    if (!selectedFile) return;
    setError(null);
    try {
      const sign = await api<{ uploadUrl: string; path: string }>("/api/files/sign", {
        method: "POST",
        json: {
          ownerType,
          ownerId,
          mode: "upload",
          contentType: selectedFile.type || "application/octet-stream",
        },
      });
      await fetch(sign.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": selectedFile.type || "application/octet-stream" },
        body: selectedFile,
      });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Files</h1>
        <p className="muted">Upload docs via presigned URLs.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Upload file</h3>
        <div style={{ display: "grid", gap: 8 }}>
          <select style={inputStyle} value={ownerType} onChange={(e) => setOwnerType(e.target.value)}>
            <option value="CLIENT">Client</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="STAFF">Staff</option>
            <option value="RECEIPT">Receipt</option>
            <option value="TENANT">Tenant</option>
          </select>
          <input
            style={inputStyle}
            placeholder="Owner ID"
            value={ownerId}
            onChange={(e) => setOwnerId(e.target.value)}
          />
          <input
            style={inputStyle}
            type="file"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          />
          <button className="cta" onClick={upload} disabled={!selectedFile || !ownerId}>
            Upload
          </button>
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Files</h3>
        <div className="muted">Listing not implemented yet.</div>
      </div>
    </div>
  );
}

const inputStyle: CSSProperties = {
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid var(--border)",
  background: "#0c0f14",
  color: "var(--text)",
};

