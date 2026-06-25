import "./App.css";
import { Link, Routes, Route } from "react-router-dom";
import DataTable from "./components/DataTable";
import Ecommerce from "./components/Ecommerce";
import Datagrid from "./components/Datagrid";
import DatagridWithJson from "./components/DatagridWithJson";
import MultiStepForm from "./components/MultiStepForm";

function App() {
  return (
    <>
      <div>
        <Link to="/datatable">DataTable | </Link>
        <Link to="/Ecommerce">Ecommerce | </Link>
        <Link to="/datagrid">Datagrid | </Link>
        <Link to="/datagridwithjson">DatagridWithJson | </Link>
        <Link to="/multistepform">MultiStepForm</Link>
      </div>
      <Routes>
        <Route path="/" element={<DataTable />} />
        <Route path="/datatable" element={<DataTable />} />
        <Route path="/Ecommerce" element={<Ecommerce />} />
        <Route path="/datagrid" element={<Datagrid />} />
        <Route path="/datagridwithjson" element={<DatagridWithJson />} />
        <Route path="/multistepform" element={<MultiStepForm />} />
      </Routes>
    </>
  );
}

export default App;
