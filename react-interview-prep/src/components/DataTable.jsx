import React, { useEffect, useState } from "react";
import { useFetch } from "../hooks/useFetch";
import Modal from "./Modal";

const DataTable = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState("asc");
  const [debouncedSearchName, setDebouncedSearchName] = useState(searchName);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [isOpen, setIsOpen] = useState(false);
  const {
    data: fetchedData,
    loading: fetchedLoading,
    error,
    refetch,
  } = useFetch("https://jsonplaceholder.typicode.com/users");

  useEffect(() => {
    const safeData = Array.isArray(fetchedData) ? fetchedData : [];
    setData(safeData);
    setFilteredData(safeData);
  }, [fetchedData]);

  useEffect(() => {
    if (searchName) setLoading(true);
  }, [searchName]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchName(searchName);
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchName]);

  useEffect(() => {
    if (!debouncedSearchName) {
      setFilteredData(data);
      setLoading(false);
      return;
    }
    const filterdata = data.filter((item) =>
      item.name.toLowerCase().includes(debouncedSearchName.toLowerCase()),
    );
    setFilteredData(filterdata);
    setLoading(false);
  }, [debouncedSearchName, data]);

  // Reset page whenever filteredData or rowsPerPage changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredData, rowsPerPage]);

  const handleNameSort = () => {
    const sortedData = [...filteredData].sort((a, b) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    setFilteredData(sortedData);
  };

  // Pagination calculations
  const totalItems = filteredData?.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + rowsPerPage,
  );

  const goToPage = (p) => setCurrentPage(Math.min(Math.max(1, p), totalPages));
  const handleRowsPerPageChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div>
      <h1>Data Table</h1>

      <div style={{ marginBottom: 8 }}>
        <input
          type="text"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          placeholder="Search by name"
        />
        <label style={{ marginLeft: 12 }}>
          Rows per page:
          <select
            value={rowsPerPage}
            onChange={handleRowsPerPageChange}
            style={{ marginLeft: 6 }}
          >
            {[5, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        !error && (
          <>
            <table>
              <thead>
                <tr>
                  <th onClick={handleNameSort} style={{ cursor: "pointer" }}>
                    Name {sortOrder === "asc" ? "▲" : "▼"}
                  </th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length ? (
                  paginatedData.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2">No data found</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div
              style={{
                marginTop: 8,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  style={{
                    fontWeight: p === currentPage ? "bold" : "normal",
                  }}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>

              <div style={{ marginLeft: "auto" }}>
                Showing {Math.min(totalItems, startIndex + 1)}-
                {Math.min(totalItems, startIndex + rowsPerPage)} of {totalItems}
              </div>
            </div>
          </>
        )
      )}

      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <h2>Modal Title</h2>
        <p>Modal Content</p>
      </Modal>
    </div>
  );
};

export default DataTable;
