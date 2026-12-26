import { useEffect, useId, useRef, useState } from "react";

// In a closed list each arrow key already picks an option. The page waits until the visitor stops.
function PatientSelect({ value, onCommit, children, ...props }) {
  const [draft, setDraft] = useState(null);
  const byKey = useRef(false);
  const settle = next => { setDraft(null); if (next !== value) onCommit(next); };
  const latest = useRef(settle);
  useEffect(() => { latest.current = settle; });
  useEffect(() => {
    if (draft === null) return undefined;
    const wait = setTimeout(() => latest.current(draft), 900);
    return () => clearTimeout(wait);
  }, [draft]);
  return (
    <select {...props} value={draft ?? value}
      onPointerDown={() => { byKey.current = false; }}
      onKeyDown={(event) => { byKey.current = event.key !== "Enter"; if (!byKey.current && draft !== null) settle(draft); }}
      onChange={(event) => { if (byKey.current) setDraft(event.target.value); else settle(event.target.value); }}
      onBlur={() => { if (draft !== null) settle(draft); }}>
      {children}
    </select>
  );
}

export default function CatalogueToolbar({ fields, count, withCollections, hasSearch, hasWidths, pt, sort, view, onChange }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");
  const triggerRef = useRef(null);
  const chips = useRef(null);
  const total = useRef(null);
  const removed = useRef(null);
  const more = useRef(null);
  const filtersId = useId();
  const active = fields.filter(({ value }) => value);
  const title = pt ? "Filtros" : "Filters";
  const clear = () => { removed.current = Infinity; onChange(Object.fromEntries(active.map(({ key }) => [key, null]))); };
  // The chip that was pressed is gone, so the keyboard goes on from the next one, or from the count.
  useEffect(() => {
    if (removed.current === null) return;
    const next = chips.current?.children[Math.min(removed.current, active.length - 1)];
    removed.current = null;
    (next || total.current)?.focus();
  }, [active.length]);
  useEffect(() => {
    const closeMore = event => { if (more.current?.open && !more.current.contains(event.target)) more.current.open = false; };
    document.addEventListener("pointerdown", closeMore);
    return () => document.removeEventListener("pointerdown", closeMore);
  }, []);
  function closeOnEscape(event) {
    if (event.key === "Escape" && more.current?.open) {
      event.preventDefault();
      more.current.open = false;
      more.current.querySelector("summary").focus();
      return;
    }
    if (!open || event.key !== "Escape" || event.defaultPrevented) return;
    setOpen(false);
    triggerRef.current?.focus();
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setLink(url);
    }
  }

  return (
    <div className="catalogue-controls" data-no-translate onKeyDown={closeOnEscape}>
      <div className="catalogue-bar" data-open={open}>
        {fields.length > 0 && (
          <button ref={triggerRef} type="button" className="catalogue-filter-trigger" aria-controls={filtersId} aria-expanded={open} onClick={() => { setOpen(!open); setCopied(false); setLink(""); }}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h18M3 17h18M8 4v6m8 4v6" /></svg>
            {title}{active.length > 0 && <span className="catalogue-filter-number">{active.length}</span>}
          </button>
        )}
        {fields.length > 0 && (
          <div id={filtersId} className="catalogue-inline" role="group" aria-label={title} aria-hidden={!open} inert={!open}>
            {fields.map(({ key, label, value, options, emptyLabel }) => (
              <PatientSelect key={key} aria-label={label} title={value ? label : undefined} value={value || ""} onCommit={(next) => onChange({ [key]: next || null })}>
                <option value="">{emptyLabel || (label === "Tipo de produto" || label === "Product type" ? (pt ? "Tipo" : "Type") : label)}</option>
                {value && !options.some(option => option.value === value) && <option value={value}>{value}</option>}
                {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </PatientSelect>
            ))}
          </div>
        )}
        <div className="catalogue-meta">
          <p ref={total} tabIndex={-1} className="catalogue-result-count" role="status">
            {count} {withCollections ? (pt ? "produtos e coleções" : "products and collections shown") : pt ? (hasSearch ? (count === 1 ? "resultado" : "resultados") : (count === 1 ? "produto" : "produtos")) : (hasSearch ? (count === 1 ? "result" : "results") : (count === 1 ? "product shown" : "products shown"))}
          </p>
          {count > 1 && (
            <PatientSelect className="catalogue-sort" aria-label={pt ? "Ordenar produtos" : "Sort products"} value={sort} onCommit={(next) => onChange({ sort: next === "featured" ? null : next })}>
              <option value="featured">{hasSearch ? (pt ? "Relevância" : "Relevance") : (pt ? "Destaques" : "Featured")}</option>
              <option value="name">{pt ? "Nome (A–Z)" : "Name (A–Z)"}</option>
              {hasWidths && <option value="width">{pt ? "Largura" : "Width"}</option>}
            </PatientSelect>
          )}
          {(open || fields.length === 0) && (
            <details ref={more} className="catalogue-more">
              <summary>{pt ? "Mais" : "More"}</summary>
              <div className="catalogue-more-panel">
                <label>{pt ? "Visualização" : "View"}
                  <PatientSelect value={view} onCommit={(next) => onChange({ view: next === "list" ? "list" : null })}>
                    <option value="grid">{pt ? "Grelha" : "Grid"}</option>
                    <option value="list">{pt ? "Lista" : "List"}</option>
                  </PatientSelect>
                </label>
                <button type="button" className="catalogue-clear" onClick={share}>{pt ? "Copiar ligação atual" : "Copy current link"}</button>
                <p role="status">{copied && (pt ? "Ligação copiada." : "Link copied.")}</p>
                {link && <input aria-label={pt ? "Ligação para partilhar" : "Link to share"} readOnly value={link} onFocus={(event) => event.target.select()} />}
              </div>
            </details>
          )}
        </div>
      </div>
      {active.length > 0 && (
        <div ref={chips} className="catalogue-applied" role="group" aria-label={pt ? "Filtros aplicados" : "Applied filters"}>
          {active.map(({ key, label: field, value, options }, index) => {
            const label = options.find(option => option.value === value)?.label ?? value;
            return <button key={key} type="button" aria-label={pt ? `Retirar filtro: ${field}: ${label}` : `Remove filter: ${field}: ${label}`} onClick={() => { removed.current = index; onChange({ [key]: null }); }}><span className="catalogue-applied-field">{field}:</span> {label}<CloseIcon /></button>;
          })}
          <button type="button" className="catalogue-clear" onClick={clear}>{pt ? "Limpar filtros" : "Clear filters"}</button>
        </div>
      )}
    </div>
  );
}

function CloseIcon() {
  return <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m4 4 8 8m0-8-8 8" /></svg>;
}
