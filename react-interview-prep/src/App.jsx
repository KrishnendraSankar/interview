import { useState } from "react";
import "./App.css";
import { Link, Routes, Route } from "react-router-dom";
import DataTable from "./components/DataTable";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <div>
        <Link to="/datatable">DataTable</Link>
      </div>
      <Routes>
        <Route path="/" element={<DataTable />} />
        <Route path="/datatable" element={<DataTable />} />
      </Routes>
    </>
  );
}

export default App;
