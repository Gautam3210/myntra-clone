import Header from "../components/Header";
import Footer from "../components/Footer";
import { Outlet } from "react-router-dom";
import FetchItems from "../components/FetchItems";
import { useSelector } from "react-redux";
import Spinner from "../components/Spinner";
import "bootstrap/dist/css/bootstrap.min.css"

function App() {
  const fetchStatus = useSelector(store => store.fetchStatus)
  return (
    <>
      <Header />
      <FetchItems/>
      {fetchStatus.currentFetching ? <Spinner/> : <Outlet />}
      {/* <Outlet /> */}
      
      <Footer />
    </>
  );
}

export default App;
