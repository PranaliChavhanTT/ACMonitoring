<<<<<<< HEAD
=======
// // import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// // import { AuthProvider, useAuth } from "./Pages/Layout/AuthContext";
// // import { ROLES, ROLE_DASHBOARD } from "./Pages/Layout/MenuConfig";
// // import ProtectedRoute from "./Pages/Layout/ProtectedRoute";

// // import Layout from "./Pages/Layout/Layout";
// // import Login from "./Pages/Layout/Login";

// // import Org_Dashboard from "./Pages/Organization/Org_Dashboard";
// // import Customer_Creation from "./Pages/Organization/CustomerCreation";
// // import Admin_Creation from "./Pages/Organization/AdminCreation";

// // import Cust_Dashboard from "./Pages/Customer/Cust_Dashboard";
// // import Admin_Dashboard from "./Pages/Admin/Admin_Dashbaord";
// // import Eng_Dashboard from "./Pages/Engineer/Eng_Dashboard";
// // import EngCreation from "./Pages/Organization/EngCreation";
// // import Locations from "./Pages/Organization/Locations";
// // import ACCreation from "./Pages/Organization/ACCreation";
// // import Trends from "./Second_Person/Frontend/Trends";
// // import HierarchySiteCreation from "./Pages/Organization/HierarchySiteCreation";

// // import AIAnalysisPage from "./Second_Person/Frontend/AIModules/AIAnalysisPage";
// // import SuperAdminLogin from "./Pages/Layout/SuperAdminLogin";
// // import ProfilePage from "./Pages/Profile/ProfilePage";
// // import Analytics from "./Pages/Analytics";
// // import Reports from "./Pages/Reports";
// // // import Settings from "./Pages/Settings";
// // import Settings from "./Pages/Settings";
// // // import { Settings } from "lucide-react";

// // function RootRedirect() {
// //   const { user } = useAuth();
// //   if (!user) return <Navigate to="/login" replace />;
// //   return <Navigate to={ROLE_DASHBOARD[user.role] || "/login"} replace />;
// // }

// // function Page({ roles, children }) {
// //   return (
// //     <ProtectedRoute allowedRoles={roles}>
// //       <Layout>{children}</Layout>
// //     </ProtectedRoute>
// //   );
// // }

// // export default function App() {
// //   return (
// //     <AuthProvider>
// //       <BrowserRouter>
// //         <Routes>
// //           <Route path="/" element={<RootRedirect />} />
// //           <Route path="/login" element={<Login />} />
// //           <Route path="/org/login" element={<SuperAdminLogin />} />

// //           <Route
// //             path="/profile"
// //             element={
// //               <Page>
// //                 <ProfilePage />
// //                 {/* <Trends /> */}
// //               </Page>
// //             }
// //           />


// //           <Route
// //             path="/org/dashboard"
// //             element={
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <Org_Dashboard />
// //                 {/* <Trends /> */}
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/customers"
// //             element={
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <Customer_Creation />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/admins"
// //             element={
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <Admin_Creation />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/engineers"
// //             element={
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <EngCreation />
// //               </Page>
// //             }
// //           />



// //           <Route
// //             path="/org/locations"
// //             element={
// //               // <Page roles={[ROLES.ENGINEER]}>
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <Locations />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/device"
// //             element={
// //               <Page>
// //                 <ACCreation />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/dashboard/trends"
// //             element={
// //               <Page>
// //                 <Trends />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/analytics"
// //             element={
// //               <Page>
// //                 <Analytics />
// //               </Page>
// //             }
// //           />
          
// //           <Route
// //             path="/analytics"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <Analytics />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/admin/analytics"
// //             element={
// //               <Page roles={[ROLES.BR_ADMIN]}>
// //                 <Analytics />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/reports"
// //             element={
// //               <Page>
// //                 <Reports />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/org/settings"
// //             element={
// //               <Page>
// //                 <Settings />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/dashboard"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <Cust_Dashboard />
// //               </Page>
// //             }
// //           />

// //           <Route path="/locations"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <Locations />
// //               </Page>
// //             }
// //           />

          
// //           <Route
// //             path="/org/hierarchy-site"
// //             element={
// //               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
// //                 <HierarchySiteCreation />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/hierarchy-site"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <HierarchySiteCreation />
// //               </Page>
// //             }
// //           />


// //           <Route path="/device"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <ACCreation />
// //               </Page>
// //             }
// //           />

// //           <Route path="/org/dashboard/ai-analysis"
// //             element={
// //               <Page>
// //                 <AIAnalysisPage />
// //               </Page>
// //             }
// //           />

// //           <Route path="/admins"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <Admin_Creation />
// //               </Page>
// //             }
// //           />

// //           <Route path="/engineers"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 <EngCreation />
// //               </Page>
// //             }
// //           />

// //           {/* <Route path="/reports"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 Report Page
// //               </Page>
// //             }
// //           />

// //           <Route path="/settings"
// //             element={
// //               <Page roles={[ROLES.CUSTOMER]}>
// //                 Setting Page
// //               </Page>
// //             }
// //           /> */}

// //           <Route
// //             path="/admin/dashboard"
// //             element={
// //               <Page
// //                 roles={[
// //                   // ROLES.ZONAL_ADMIN,
// //                   // ROLES.CIRCLE_ADMIN,
// //                   ROLES.BR_ADMIN,
// //                 ]}
// //               >
// //                 <Admin_Dashboard />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/admin/sites"
// //             element={
// //               <Page roles={[ROLES.BR_ADMIN]}>
// //                 <Locations />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/admin/device"
// //             element={
// //               <Page roles={[ROLES.BR_ADMIN]}>
// //                 <ACCreation />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/engineer/sites"
// //             element={
// //               <Page roles={[ROLES.ENGINEER]}>
// //                 <Locations />
// //               </Page>
// //             }
// //           />

// //           <Route
// //             path="/engineer/dashboard"
// //             element={
// //               <Page roles={[ROLES.ENGINEER]}>
// //                 <Eng_Dashboard />
// //               </Page>
// //             }
// //           />

// //           <Route path="*" element={<RootRedirect />} />
// //         </Routes>
// //       </BrowserRouter>
// //     </AuthProvider>
// //   );
// // }


// import { lazy, Suspense } from "react";
>>>>>>> d7d81d7 (Analytics and Trends page changes)
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { AuthProvider, useAuth } from "./Pages/Layout/AuthContext";
// import { ROLES, ROLE_DASHBOARD } from "./Pages/Layout/MenuConfig";
// import ProtectedRoute from "./Pages/Layout/ProtectedRoute";

// import Layout from "./Pages/Layout/Layout";
// import Login from "./Pages/Layout/Login";

<<<<<<< HEAD
// import Org_Dashboard from "./Pages/Organization/Org_Dashboard";
// import Customer_Creation from "./Pages/Organization/CustomerCreation";
// import Admin_Creation from "./Pages/Organization/AdminCreation";
=======
// const Org_Dashboard = lazy(() => import("./Pages/Organization/Org_Dashboard"));
// const Customer_Creation = lazy(() => import("./Pages/Organization/CustomerCreation"));
// const Admin_Creation = lazy(() => import("./Pages/Organization/AdminCreation"));
>>>>>>> d7d81d7 (Analytics and Trends page changes)

// import Cust_Dashboard from "./Pages/Customer/Cust_Dashboard";
// import Admin_Dashboard from "./Pages/Admin/Admin_Dashbaord";
// import Eng_Dashboard from "./Pages/Engineer/Eng_Dashboard";
<<<<<<< HEAD
// import EngCreation from "./Pages/Organization/EngCreation";
// import Locations from "./Pages/Organization/Locations";
// import ACCreation from "./Pages/Organization/ACCreation";
// import Trends from "./Second_Person/Frontend/Trends";
// import HierarchySiteCreation from "./Pages/Organization/HierarchySiteCreation";

// import AIAnalysisPage from "./Second_Person/Frontend/AIModules/AIAnalysisPage";
// import SuperAdminLogin from "./Pages/Layout/SuperAdminLogin";
// import ProfilePage from "./Pages/Profile/ProfilePage";
// import Analytics from "./Pages/Analytics";
// import Reports from "./Pages/Reports";
// // import Settings from "./Pages/Settings";
// import Settings from "./Pages/Settings";
=======
// const EngCreation = lazy(() => import("./Pages/Organization/EngCreation"));
// const Locations = lazy(() => import("./Pages/Organization/Locations"));
// const ACCreation = lazy(() => import("./Pages/Organization/ACCreation"));
// const Trends = lazy(() => import("./Second_Person/Frontend/Trends"));
// const HierarchySiteCreation = lazy(() => import("./Pages/Organization/HierarchySiteCreation"));

// const AIAnalysisPage = lazy(() => import("./Second_Person/Frontend/AIModules/AIAnalysisPage"));
// import SuperAdminLogin from "./Pages/Layout/SuperAdminLogin";
// const ProfilePage = lazy(() => import("./Pages/Profile/ProfilePage"));
// const Analytics = lazy(() => import("./Pages/Analytics"));
// const Reports = lazy(() => import("./Pages/Reports"));
// // import Settings from "./Pages/Settings";
// const Settings = lazy(() => import("./Pages/Settings"));
>>>>>>> d7d81d7 (Analytics and Trends page changes)
// // import { Settings } from "lucide-react";

// function RootRedirect() {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   return <Navigate to={ROLE_DASHBOARD[user.role] || "/login"} replace />;
// }

// function Page({ roles, children }) {
//   return (
//     <ProtectedRoute allowedRoles={roles}>
<<<<<<< HEAD
//       <Layout>{children}</Layout>
=======
//       <Layout>
//         <Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
//           {children}
//         </Suspense>
//       </Layout>
>>>>>>> d7d81d7 (Analytics and Trends page changes)
//     </ProtectedRoute>
//   );
// }

// export default function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Routes>
//           <Route path="/" element={<RootRedirect />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/org/login" element={<SuperAdminLogin />} />

//           <Route
//             path="/profile"
//             element={
//               <Page>
//                 <ProfilePage />
//                 {/* <Trends /> */}
//               </Page>
//             }
//           />


//           <Route
//             path="/org/dashboard"
//             element={
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <Org_Dashboard />
//                 {/* <Trends /> */}
//               </Page>
//             }
//           />

//           <Route
//             path="/org/customers"
//             element={
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <Customer_Creation />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/admins"
//             element={
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <Admin_Creation />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/engineers"
//             element={
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <EngCreation />
//               </Page>
//             }
//           />



//           <Route
//             path="/org/locations"
//             element={
//               // <Page roles={[ROLES.ENGINEER]}>
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <Locations />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/device"
//             element={
//               <Page>
//                 <ACCreation />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/dashboard/trends"
//             element={
//               <Page>
//                 <Trends />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/analytics"
//             element={
//               <Page>
//                 <Analytics />
//               </Page>
//             }
//           />
          
//           <Route
//             path="/analytics"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <Analytics />
//               </Page>
//             }
//           />

//           <Route
//             path="/admin/analytics"
//             element={
//               <Page roles={[ROLES.BR_ADMIN]}>
//                 <Analytics />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/reports"
//             element={
//               <Page>
//                 <Reports />
//               </Page>
//             }
//           />

//           <Route
//             path="/org/settings"
//             element={
//               <Page>
//                 <Settings />
//               </Page>
//             }
//           />

//           <Route
//             path="/dashboard"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <Cust_Dashboard />
//               </Page>
//             }
//           />

//           <Route path="/locations"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <Locations />
//               </Page>
//             }
//           />

          
//           <Route
//             path="/org/hierarchy-site"
//             element={
//               <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
//                 <HierarchySiteCreation />
//               </Page>
//             }
//           />

//           <Route
//             path="/hierarchy-site"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <HierarchySiteCreation />
//               </Page>
//             }
//           />


//           <Route path="/device"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <ACCreation />
//               </Page>
//             }
//           />

//           <Route path="/org/dashboard/ai-analysis"
//             element={
//               <Page>
//                 <AIAnalysisPage />
//               </Page>
//             }
//           />

//           <Route path="/admins"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <Admin_Creation />
//               </Page>
//             }
//           />

//           <Route path="/engineers"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 <EngCreation />
//               </Page>
//             }
//           />

//           {/* <Route path="/reports"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 Report Page
//               </Page>
//             }
//           />

//           <Route path="/settings"
//             element={
//               <Page roles={[ROLES.CUSTOMER]}>
//                 Setting Page
//               </Page>
//             }
//           /> */}

//           <Route
//             path="/admin/dashboard"
//             element={
//               <Page
//                 roles={[
//                   // ROLES.ZONAL_ADMIN,
//                   // ROLES.CIRCLE_ADMIN,
//                   ROLES.BR_ADMIN,
//                 ]}
//               >
//                 <Admin_Dashboard />
//               </Page>
//             }
//           />

//           <Route
//             path="/admin/sites"
//             element={
//               <Page roles={[ROLES.BR_ADMIN]}>
//                 <Locations />
//               </Page>
//             }
//           />

//           <Route
//             path="/admin/device"
//             element={
//               <Page roles={[ROLES.BR_ADMIN]}>
//                 <ACCreation />
//               </Page>
//             }
//           />

//           <Route
//             path="/engineer/sites"
//             element={
//               <Page roles={[ROLES.ENGINEER]}>
//                 <Locations />
//               </Page>
//             }
//           />

//           <Route
//             path="/engineer/dashboard"
//             element={
//               <Page roles={[ROLES.ENGINEER]}>
//                 <Eng_Dashboard />
//               </Page>
//             }
//           />

//           <Route path="*" element={<RootRedirect />} />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }


<<<<<<< HEAD
=======

>>>>>>> d7d81d7 (Analytics and Trends page changes)
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./Pages/Layout/AuthContext";
import { ROLES, ROLE_DASHBOARD } from "./Pages/Layout/MenuConfig";
import ProtectedRoute from "./Pages/Layout/ProtectedRoute";

import Layout from "./Pages/Layout/Layout";
import Login from "./Pages/Layout/Login";

const Org_Dashboard = lazy(() => import("./Pages/Organization/Org_Dashboard"));
const Customer_Creation = lazy(() => import("./Pages/Organization/CustomerCreation"));
const Admin_Creation = lazy(() => import("./Pages/Organization/AdminCreation"));

import Cust_Dashboard from "./Pages/Customer/Cust_Dashboard";
import Admin_Dashboard from "./Pages/Admin/Admin_Dashbaord";
import Eng_Dashboard from "./Pages/Engineer/Eng_Dashboard";
const EngCreation = lazy(() => import("./Pages/Organization/EngCreation"));
const Locations = lazy(() => import("./Pages/Organization/Locations"));
const ACCreation = lazy(() => import("./Pages/Organization/ACCreation"));
const Trends = lazy(() => import("./Second_Person/Frontend/Trends"));
const HierarchySiteCreation = lazy(() => import("./Pages/Organization/HierarchySiteCreation"));

const AIAnalysisPage = lazy(() => import("./Second_Person/Frontend/AIModules/AIAnalysisPage"));
import SuperAdminLogin from "./Pages/Layout/SuperAdminLogin";
const ProfilePage = lazy(() => import("./Pages/Profile/ProfilePage"));
const Analytics = lazy(() => import("./Pages/Analytics"));
<<<<<<< HEAD
=======
const AlertsPage = lazy(() => import("./Second_Person/Frontend/KPI Cards/AlertsPage"));
>>>>>>> d7d81d7 (Analytics and Trends page changes)
const Reports = lazy(() => import("./Pages/Reports"));
// import Settings from "./Pages/Settings";
const Settings = lazy(() => import("./Pages/Settings"));
// import { Settings } from "lucide-react";

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_DASHBOARD[user.role] || "/login"} replace />;
}

function Page({ roles, children }) {
  return (
    <ProtectedRoute allowedRoles={roles}>
      <Layout>
        <Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
          {children}
        </Suspense>
      </Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/org/login" element={<SuperAdminLogin />} />

          <Route
            path="/profile"
            element={
              <Page>
                <ProfilePage />
                {/* <Trends /> */}
              </Page>
            }
          />


          <Route
            path="/org/dashboard"
            element={
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <Org_Dashboard />
                {/* <Trends /> */}
              </Page>
            }
          />

          <Route
            path="/org/customers"
            element={
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <Customer_Creation />
              </Page>
            }
          />

          <Route
            path="/org/admins"
            element={
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <Admin_Creation />
              </Page>
            }
          />

          <Route
            path="/org/engineers"
            element={
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <EngCreation />
              </Page>
            }
          />



          <Route
            path="/org/locations"
            element={
              // <Page roles={[ROLES.ENGINEER]}>
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <Locations />
              </Page>
            }
          />

          <Route
            path="/org/device"
            element={
              <Page>
                <ACCreation />
              </Page>
            }
          />

          <Route
            path="/org/dashboard/trends"
            element={
              <Page>
                <Trends />
              </Page>
            }
          />

          <Route
            path="/org/dashboard/alerts"
            element={
              <Page>
                <AlertsPage />
              </Page>
            }
          />

          <Route
            path="/org/analytics"
            element={
              <Page>
                <Analytics />
              </Page>
            }
          />
          
          <Route
            path="/analytics"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <Analytics />
              </Page>
            }
          />

          <Route
            path="/admin/analytics"
            element={
              <Page roles={[ROLES.BR_ADMIN]}>
                <Analytics />
              </Page>
            }
          />

          <Route
            path="/org/reports"
            element={
              <Page>
                <Reports />
              </Page>
            }
          />

          <Route
            path="/org/settings"
            element={
              <Page>
                <Settings />
              </Page>
            }
          />

          <Route
            path="/dashboard"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <Cust_Dashboard />
              </Page>
            }
          />

          <Route path="/locations"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <Locations />
              </Page>
            }
          />

          
          <Route
            path="/org/hierarchy-site"
            element={
              <Page roles={[ROLES.ORG_SUPER_ADMIN]}>
                <HierarchySiteCreation />
              </Page>
            }
          />

          <Route
            path="/hierarchy-site"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <HierarchySiteCreation />
              </Page>
            }
          />


          <Route path="/device"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <ACCreation />
              </Page>
            }
          />

          <Route path="/org/dashboard/ai-analysis"
            element={
              <Page>
                <AIAnalysisPage />
              </Page>
            }
          />

          <Route path="/admins"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <Admin_Creation />
              </Page>
            }
          />

          <Route path="/engineers"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                <EngCreation />
              </Page>
            }
          />

          {/* <Route path="/reports"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                Report Page
              </Page>
            }
          />

          <Route path="/settings"
            element={
              <Page roles={[ROLES.CUSTOMER]}>
                Setting Page
              </Page>
            }
          /> */}

          <Route
            path="/admin/dashboard"
            element={
              <Page
                roles={[
                  // ROLES.ZONAL_ADMIN,
                  // ROLES.CIRCLE_ADMIN,
                  ROLES.BR_ADMIN,
                ]}
              >
                <Admin_Dashboard />
              </Page>
            }
          />

          <Route
            path="/admin/sites"
            element={
              <Page roles={[ROLES.BR_ADMIN]}>
                <Locations />
              </Page>
            }
          />

          <Route
            path="/admin/device"
            element={
              <Page roles={[ROLES.BR_ADMIN]}>
                <ACCreation />
              </Page>
            }
          />

          <Route
            path="/engineer/sites"
            element={
              <Page roles={[ROLES.ENGINEER]}>
                <Locations />
              </Page>
            }
          />

          <Route
            path="/engineer/dashboard"
            element={
              <Page roles={[ROLES.ENGINEER]}>
                <Eng_Dashboard />
              </Page>
            }
          />

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
