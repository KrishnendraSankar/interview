import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, useMemo } from "react";
import gridData from "../data/griddata.json";

const DatagridWithJson = () => {
  "use no memo";
  const parentRef = useRef(null);
  const COLS = 10;

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < gridData.length; i += COLS) {
      result.push(gridData.slice(i, i + COLS));
    }
    return result;
  }, []);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50, // ✅ Fixed: match your actual row height
    overscan: 5, // ✅ Fixed: was 10 — too high, defeats virtualization
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  return (
    <div>
      {/* 🔍 Debug bar — proves virtualization is working */}
      <div
        style={{
          padding: "6px 12px",
          background: "#1e1e2e",
          color: "#a6e3a1",
          fontFamily: "monospace",
          fontSize: "13px",
          borderRadius: "4px 4px 0 0",
          display: "flex",
          gap: "24px",
        }}
      >
        <span>
          ✅ DOM rows:{" "}
          <strong style={{ color: "#89b4fa" }}>{virtualItems.length}</strong>
          <span style={{ color: "#585b70" }}> / {rows.length} total</span>
        </span>
        <span>
          👁 Visible window:{" "}
          <strong style={{ color: "#f38ba8" }}>
            #{(virtualItems[0]?.index ?? -1) + 1} – #
            {(virtualItems[virtualItems.length - 1]?.index ?? -1) + 1}
          </strong>
          <span style={{ color: "#585b70" }}>
            {" "}
            (rows in DOM swap on scroll)
          </span>
        </span>
      </div>

      <div
        ref={parentRef}
        style={{
          height: "500px",
          overflow: "auto",
          overflowX: "hidden",
          boxSizing: "border-box",
          width: "100%",
          border: "1px solid #ccc",
          borderTop: "none",
        }}
      >
        {/* Sizer div — gives the scrollbar the correct total height */}
        <div style={{ height: `${totalSize}px`, position: "relative" }}>
          {virtualItems.map((virtualRow) => {
            const row = rows[virtualRow.index];
            return (
              <div
                key={virtualRow.index}
                data-index={virtualRow.index}
                ref={(el) => rowVirtualizer.measureElement(el)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                  boxSizing: "border-box",
                  display: "grid",
                  gridTemplateColumns: `40px repeat(${COLS}, 1fr)`,
                  gap: "4px",
                  padding: "6px 8px",
                  borderBottom: "1px solid #eee",
                  alignItems: "center",
                }}
              >
                {/* Row index label */}
                <div
                  style={{
                    fontSize: "11px",
                    color: "#888",
                    fontFamily: "monospace",
                    textAlign: "right",
                    paddingRight: "6px",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  {virtualRow.index + 1}
                </div>

                {row.map((cell) => (
                  <div
                    key={cell.id}
                    style={{
                      padding: "4px 6px",
                      fontSize: "12px",
                      background: "#f9f9f9",
                      borderRadius: "3px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cell.value}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DatagridWithJson;
