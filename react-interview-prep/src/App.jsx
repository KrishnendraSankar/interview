import { useState } from "react";
import "./App.css";
import { Link, Routes, Route } from "react-router-dom";
import DataTable from "./components/DataTable";
import Ecommerce from "./components/Ecommerce";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <div>
        <Link to="/datatable">DataTable | </Link>

        <Link to="/Ecommerce">Ecommerce</Link>
      </div>
      <Routes>
        <Route path="/" element={<DataTable />} />
        <Route path="/datatable" element={<DataTable />} />
        <Route path="/Ecommerce" element={<Ecommerce />} />
      </Routes>
    </>
  );
}

export default App;
