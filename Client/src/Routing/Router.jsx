import { Suspense, lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import App from "../App.jsx";
import PageLoader from "../components/PageLoader";
import ProtectedRoute from "../components/ProtectedRoute";

const Home = lazy(() => import("../pages/Home.jsx"));
const Register = lazy(() => import("../pages/Register.jsx"));
const About = lazy(() => import("../pages/About.jsx"));
const Contact = lazy(() => import("../pages/Contact.jsx"));
const AgriStore = lazy(() => import("../pages/AgriStore.jsx"));
const Login = lazy(() => import("../pages/Login.jsx"));
const FarmerDashboard = lazy(() => import("../pages/FarmerDashboard.jsx"));
const CustomerDashboard = lazy(() => import("../pages/CustomerDashboard.jsx"));
const AdminDashboard = lazy(() => import("../pages/AdminDashboard.jsx"));
const PageNotFound = lazy(() => import("../helper/NotFound.jsx"));

const withSuspense = (node) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

const Routes = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: withSuspense(<Home />) },
      { path: "/Home", element: withSuspense(<Home />) },
      { path: "/Register", element: withSuspense(<Register />) },
      { path: "/About", element: withSuspense(<About />) },
      { path: "/Contact", element: withSuspense(<Contact />) },
      { path: "/Store", element: withSuspense(<AgriStore />) },
      { path: "/Login", element: withSuspense(<Login />) },
      {
        path: "/farmer-dashboard",
        element: (
          <ProtectedRoute allow={["farmer"]}>
            {withSuspense(<FarmerDashboard />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "/customer-dashboard",
        element: (
          <ProtectedRoute allow={["customer"]}>
            {withSuspense(<CustomerDashboard />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin-dashboard",
        element: (
          <ProtectedRoute allow={["admin"]}>
            {withSuspense(<AdminDashboard />)}
          </ProtectedRoute>
        ),
      },
      { path: "*", element: withSuspense(<PageNotFound />) },
    ],
  },
]);

export default Routes;
