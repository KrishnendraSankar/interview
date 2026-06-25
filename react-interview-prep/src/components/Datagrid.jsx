import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";

const Datagrid = () => {
  const parentRef = useRef(null);
  const ROWS = 100;
  const COLS = 10;
  const totalItems = ROWS * COLS;

  const rowVirtualizer = useVirtualizer({
    count: totalItems,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 43, // 35px + 8px gap
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  const paddingTop =
    virtualItems.length > 0 ? virtualItems?.[0]?.start || 0 : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? totalSize - (virtualItems?.[virtualItems.length - 1]?.end || 0)
      : 0;

  return (
    <div ref={parentRef} style={{ height: "500px", overflow: "auto" }}>
      <div
        className="grid-container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(10, 1fr)",
          gap: "8px",
          padding: "16px",
          paddingTop: `${paddingTop}px`,
          paddingBottom: `${paddingBottom}px`,
        }}
      >
        {virtualItems.map((virtualItem) => {
          const index = virtualItem.index;
          const row = Math.floor(index / COLS);
          const col = index % COLS;
          return (
            <div
              key={`${row}-${col}`}
              data-index={index}
              ref={rowVirtualizer.measureElement}
              className="grid-item"
              style={{
                border: "1px solid #ccc",
                padding: "8px",
                textAlign: "center",
                backgroundColor: "#f5f5f5",
              }}
            >
              {`${row}-${col}`}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Datagrid;
